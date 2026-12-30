// Automated Vitest tests covering CSV loading, CIN decoding, typos, phonetic matches, old names, and AI assistant analytics.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCompaniesCsv } from '../../../data/loadCompanies';
import { retrieveGroundedContext, runDynamicLocalCopilot } from '../../ai/registryAssistant';
import { decodeCin, formatInrCompact, formatInrExact } from '../../formatters';
import { searchCompanies } from '../engine';
import { indianPhoneticKey } from '../normalize';
import type { SearchFilters } from '../types';

const csvPath = path.resolve(process.cwd(), 'public/companies.csv');
const companies = parseCompaniesCsv(fs.readFileSync(csvPath, 'utf8'));

const DEFAULT_FILTERS: SearchFilters = {
  states: [],
  statuses: [],
  oldNameOnly: false,
  sort: 'relevance',
};

describe('Dataset integrity & formatters', () => {
  it('loads all 600 companies with accurate homonym counts and 90 old_name rows', () => {
    expect(companies).toHaveLength(600);
    expect(companies.filter((c) => c.oldName.length > 0)).toHaveLength(90);

    const manthan = companies.filter((c) => c.name === 'Manthan Logistics Private Limited');
    expect(manthan).toHaveLength(5);
    expect(manthan.every((c) => c.homonymCount === 5)).toBe(true);
  });

  it('decodes CIN anatomy and formats Indian Rupees cleanly', () => {
    const decoded = decodeCin('U63241UP2023PTC100000');
    expect(decoded.valid).toBe(true);
    expect(decoded.listingLabel).toBe('Unlisted');
    expect(decoded.nicCode).toBe('63241');
    expect(decoded.rocStateCode).toBe('UP');
    expect(decoded.incorporationYear).toBe('2023');
    expect(decoded.companyClassLabel).toBe('Private Limited (PTC)');
    expect(decoded.registrationNumber).toBe('100000');

    expect(formatInrCompact(42900000)).toBe('₹4.29 Cr');
    expect(formatInrCompact(600000)).toBe('₹6.00 L');
    expect(formatInrExact(42900000)).toBe('₹4,29,00,000');
  });

  it('unifies Indian/UK spelling variants via phonetic key without collapsing distinct brands', () => {
    expect(indianPhoneticKey('Vasundhara')).toBe(indianPhoneticKey('Vasundhra'));
    expect(indianPhoneticKey('Westbrooke')).toBe(indianPhoneticKey('Westbrook'));
    expect(indianPhoneticKey('Harbourly')).toBe(indianPhoneticKey('Harborly'));
    expect(indianPhoneticKey('Aarohan')).toBe(indianPhoneticKey('Arohan'));
    expect(indianPhoneticKey('Sahyadriya')).toBe(indianPhoneticKey('Sahyadri'));
    expect(indianPhoneticKey('Chandika')).not.toBe(indianPhoneticKey('Manthan'));
  });
});

describe('Company search engine', () => {
  it('returns all 600 companies cleanly when query is empty', () => {
    const res = searchCompanies(companies, '', DEFAULT_FILTERS);
    expect(res.queryInfo.isEmpty).toBe(true);
    expect(res.results).toHaveLength(600);
    expect(res.statusCounts.All).toBe(600);
    expect(res.statusCounts.Active).toBe(339);
  });

  it('matches abbreviated legal forms and omitted parentheses', () => {
    const pvtLtd = searchCompanies(companies, 'Chandika Textiles Pvt Ltd', DEFAULT_FILTERS);
    expect(pvtLtd.results[0].company.name).toBe('Chandika Textiles Private Limited');

    const girnar = searchCompanies(companies, 'Girnar Infra', DEFAULT_FILTERS);
    expect(girnar.results.some((r) => r.company.name === 'Girnar Infra (India) Limited')).toBe(true);
  });

  it('recovers from realistic spelling mistakes, transpositions, and vowel omissions', () => {
    const res1 = searchCompanies(companies, 'Chnadika Textles', DEFAULT_FILTERS);
    expect(res1.results.length).toBeGreaterThan(0);
    expect(res1.results[0].company.name).toContain('Chandika Textiles');

    const res2 = searchCompanies(companies, 'Vasundhara Chemikals', DEFAULT_FILTERS);
    expect(res2.results.length).toBeGreaterThan(0);
    expect(res2.results[0].company.name).toContain('Vasundhra Chemicals');

    const res3 = searchCompanies(companies, 'Westbrook Stels', DEFAULT_FILTERS);
    expect(res3.results.length).toBeGreaterThan(0);
    expect(res3.results[0].company.name).toContain('Westbrooke Steels');

    const res4 = searchCompanies(companies, 'Zefirus Logstics', DEFAULT_FILTERS);
    expect(res4.results.length).toBeGreaterThan(0);
    expect(res4.results[0].company.name).toContain('Zephyrus Logistics');
  });

  it('matches split compound brand names and missing-space queries', () => {
    const split = searchCompanies(companies, 'Blue Peak Infra', DEFAULT_FILTERS);
    expect(split.results.some((r) => r.company.name === 'Bluepeak Infra India Limited')).toBe(true);

    const compact = searchCompanies(companies, 'chandikatextiles', DEFAULT_FILTERS);
    expect(compact.results.some((r) => r.company.name.includes('Chandika Textiles'))).toBe(true);
  });

  it('finds companies by former registered name (old_name), including with typos', () => {
    const oldExact = searchCompanies(companies, 'Everline Foods Pvt Ltd', DEFAULT_FILTERS);
    const quillon = oldExact.results.find(
      (r) => r.company.companyNumber === 'U91543WB1991PTC100411'
    );
    expect(quillon).toBeDefined();
    expect(quillon?.company.name).toBe('Quillon Agro India Private Limited');
    expect(quillon?.match.matchedOn).toBe('old_name');

    const oldTypo = searchCompanies(companies, 'Harborly Electricls', DEFAULT_FILTERS);
    const manthan = oldTypo.results.find(
      (r) => r.company.companyNumber === 'U16488TG1997PTC100685'
    );
    expect(manthan).toBeDefined();
    expect(manthan?.match.matchedOn).toBe('old_name');
  });

  it('finds companies by exact CIN, spaced CIN, registration tail, OCR confusion, and 1-char typo', () => {
    const exact = searchCompanies(companies, 'U63241UP2023PTC100000', DEFAULT_FILTERS);
    expect(exact.results[0].company.companyNumber).toBe('U63241UP2023PTC100000');
    expect(exact.results[0].match.matchedOn).toBe('cin');
    expect(exact.results[0].match.matchKind).toBe('exact');

    const spaced = searchCompanies(companies, 'u26441 rj 1988 plc 100137', DEFAULT_FILTERS);
    expect(spaced.results[0].company.companyNumber).toBe('U26441RJ1988PLC100137');

    const tail = searchCompanies(companies, '100137', DEFAULT_FILTERS);
    expect(tail.results[0].company.companyNumber).toBe('U26441RJ1988PLC100137');

    const ocr = searchCompanies(companies, 'U63241UP2023PTC1OOOOO', DEFAULT_FILTERS);
    expect(ocr.results[0].company.companyNumber).toBe('U63241UP2023PTC100000');

    const transposedCin = searchCompanies(companies, 'U26441RJ1988PLC100173', DEFAULT_FILTERS);
    expect(transposedCin.results[0].company.companyNumber).toBe('U26441RJ1988PLC100137');
    expect(transposedCin.results[0].match.matchKind).toBe('fuzzy');
  });

  it('filters accurately by state and status and exposes filter relaxation counts on conflict', () => {
    const filtered = searchCompanies(companies, 'Manthan Logistics', {
      states: ['Telangana'],
      statuses: ['Active'],
      oldNameOnly: false,
      sort: 'relevance',
    });
    expect(filtered.results).toHaveLength(2);
    expect(filtered.results.every((r) => r.company.state === 'Telangana' && r.company.status === 'Active')).toBe(
      true
    );

    const conflict = searchCompanies(companies, 'Manthan Logistics', {
      states: ['Delhi'],
      statuses: ['Strike Off'],
      oldNameOnly: false,
      sort: 'relevance',
    });
    expect(conflict.results).toHaveLength(0);
    expect(conflict.filterRelaxations.clearAllCount).toBe(7);
  });

  it('handles wrong/unknown queries cleanly without hallucinating matches', () => {
    const gibberish = searchCompanies(companies, 'zzzzqqqqxxxx', DEFAULT_FILTERS);
    expect(gibberish.results).toHaveLength(0);
    expect(gibberish.suggestions.length).toBeGreaterThan(0);

    const outsideCompany = searchCompanies(companies, 'Tata Consultancy Services', DEFAULT_FILTERS);
    expect(outsideCompany.results).toHaveLength(0);
  });

  it('handles very long pasted text cleanly (extracts embedded CIN or truncates safely)', () => {
    const longWithCin =
      'Please verify the MCA master data and compliance filing status before closing the transaction for ' +
      'U16488TG1997PTC100685 which was previously registered in Telangana and needs urgent due diligence by tomorrow morning.';
    const extracted = searchCompanies(companies, longWithCin, DEFAULT_FILTERS);
    expect(extracted.queryInfo.isVeryLong).toBe(true);
    expect(extracted.queryInfo.extractedCin).toBe('U16488TG1997PTC100685');
    expect(extracted.results[0].company.companyNumber).toBe('U16488TG1997PTC100685');

    const longNonsense = 'xyzw '.repeat(120);
    const truncated = searchCompanies(companies, longNonsense, DEFAULT_FILTERS);
    expect(truncated.queryInfo.isVeryLong).toBe(true);
    expect(truncated.queryInfo.wasTruncated).toBe(true);
    expect(truncated.results).toHaveLength(0);
  });

  it('detects state or status search intent cleanly', () => {
    const stateOnly = searchCompanies(companies, 'Maharashtra', DEFAULT_FILTERS);
    expect(stateOnly.queryInfo.detectedStateIntent).toBe('Maharashtra');

    const statusOnly = searchCompanies(companies, 'Strike Off', DEFAULT_FILTERS);
    expect(statusOnly.queryInfo.detectedStatusIntent).toBe('Strike Off');
  });
});

describe('FileSure AI Copilot grounded retrieval', () => {
  const states = Array.from(new Set(companies.map((c) => c.state))).sort();

  it('retrieves former-name matches from natural language questions', () => {
    const out = runDynamicLocalCopilot('Which company used to be Everline Foods?', companies, states);
    expect(out.companies.some((c) => c.companyNumber === 'U91543WB1991PTC100411')).toBe(true);
    expect(out.reply).toContain('Quillon Agro India Private Limited');
  });

  it('parses state, status, and INR Crore capital constraints cleanly', () => {
    const ret = retrieveGroundedContext(
      'Active companies in Maharashtra above ₹3 Cr',
      companies,
      states
    );
    expect(ret.states).toEqual(['Maharashtra']);
    expect(ret.statuses).toEqual(['Active']);
    expect(ret.capitalMinInr).toBe(30_000_000);
    expect(ret.totalMatched).toBeGreaterThan(0);
    expect(
      ret.matchedCompanies.every(
        (c) =>
          c.state === 'Maharashtra' &&
          c.status === 'Active' &&
          c.paidUpCapitalInr >= 30_000_000
      )
    ).toBe(true);
  });

  it('answers analytical, ranking, greeting, and follow-up prompts dynamically', () => {
    const greeting = runDynamicLocalCopilot('hi', companies, states);
    expect(greeting.reply).toContain('FileSure AI');
    expect(greeting.reply).not.toContain('No entity');

    const strikeOffByState = runDynamicLocalCopilot(
      'Which state has the most Strike Off companies?',
      companies,
      states
    );
    expect(strikeOffByState.reply).toContain('State breakdown');

    const oldest = runDynamicLocalCopilot('What is the oldest company in Karnataka?', companies, states);
    expect(oldest.reply).toContain('Oldest');
    expect(oldest.companies[0].state).toBe('Karnataka');

    const topCap = runDynamicLocalCopilot(
      'Top 3 companies by paid-up capital in Gujarat',
      companies,
      states
    );
    expect(topCap.companies).toHaveLength(3);
    expect(topCap.companies[0].paidUpCapitalInr).toBeGreaterThanOrEqual(
      topCap.companies[1].paidUpCapitalInr
    );

    const cmp = runDynamicLocalCopilot(
      'Compare Manthan Logistics entities in Telangana',
      companies,
      states
    );
    expect(cmp.suggestedAction?.compareCins).toHaveLength(2);
    expect(cmp.reply).toContain('How to distinguish');

    const followUp = runDynamicLocalCopilot(
      'Which of these has the highest capital?',
      companies,
      states,
      cmp.companies
    );
    expect(followUp.companies[0].companyNumber).toBe('U16488TG1997PTC100685');

    const exp = runDynamicLocalCopilot(
      'What do Amalgamated and Strike Off mean?',
      companies,
      states
    );
    expect(exp.reply).toContain('Amalgamated');
    expect(exp.reply).toContain('Strike Off');
  });
});
