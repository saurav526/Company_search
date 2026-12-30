// Runs the multi-stage search engine across names, former names, and CINs along with filters, highlights, and suggestions.
import { bigramDice, damerauLevenshtein } from './distance';
import {
  cleanCin,
  condenseLongQuery,
  extractCinFromLongText,
  indianPhoneticKey,
  ocrNormalizeCin,
  tokenizeCompanyText,
} from './normalize';
import type {
  CompanyRecord,
  CompanyStatus,
  HighlightSpan,
  MatchDetails,
  MatchKind,
  QueryAnalysis,
  QuerySuggestion,
  RankedCompany,
  SearchFilters,
  SearchResponse,
} from './types';

const STATUS_ALIASES: Record<string, CompanyStatus> = {
  active: 'Active',
  amalgamated: 'Amalgamated',
  'under liquidation': 'Under Liquidation',
  liquidation: 'Under Liquidation',
  'strike off': 'Strike Off',
  strikeoff: 'Strike Off',
  struck: 'Strike Off',
};

const STATE_LIST_LOWER = new Map<string, string>([
  ['delhi', 'Delhi'],
  ['gujarat', 'Gujarat'],
  ['karnataka', 'Karnataka'],
  ['kerala', 'Kerala'],
  ['maharashtra', 'Maharashtra'],
  ['rajasthan', 'Rajasthan'],
  ['tamil nadu', 'Tamil Nadu'],
  ['telangana', 'Telangana'],
  ['uttar pradesh', 'Uttar Pradesh'],
  ['west bengal', 'West Bengal'],
]);

export function analyzeQuery(raw: string): QueryAnalysis {
  const trimmed = raw.trim();
  const originalLength = trimmed.length;
  const isEmpty = originalLength === 0;
  const isVeryLong = originalLength > 120;

  if (isEmpty) {
    return {
      raw,
      trimmed: '',
      effectiveQuery: '',
      isEmpty: true,
      isVeryLong: false,
      wasTruncated: false,
      originalLength: 0,
      extractedCin: null,
      looksLikeCin: false,
      detectedStateIntent: null,
      detectedStatusIntent: null,
    };
  }

  const extractedCin = isVeryLong ? extractCinFromLongText(trimmed) : null;
  let effectiveQuery = trimmed;
  let wasTruncated = false;

  if (isVeryLong) {
    if (extractedCin) {
      effectiveQuery = extractedCin;
    } else {
      effectiveQuery = condenseLongQuery(trimmed, 120, 10);
      wasTruncated = true;
    }
  }

  const clean = cleanCin(effectiveQuery);
  const digitCount = (clean.match(/\d/g) ?? []).length;
  const looksLikeCin =
    /^[LU]\d{2,}/.test(clean) ||
    /^\d{5,8}$/.test(clean) ||
    /[A-Z]{2}\d{4}P[LT]C/.test(clean) ||
    (clean.length >= 4 && digitCount >= 3 && digitCount / clean.length >= 0.35);

  const lower = trimmed.toLowerCase().replace(/\s+/g, ' ');
  const detectedStateIntent = STATE_LIST_LOWER.get(lower) ?? null;
  const detectedStatusIntent = STATUS_ALIASES[lower] ?? null;

  return {
    raw,
    trimmed,
    effectiveQuery,
    isEmpty: false,
    isVeryLong,
    wasTruncated,
    originalLength,
    extractedCin,
    looksLikeCin,
    detectedStateIntent,
    detectedStatusIntent,
  };
}

interface TokenMatchResult {
  score: number;
  kind: MatchKind;
  matchedCompanyToken: string;
}

function maxEditsForLength(len: number): number {
  if (len <= 2) return 0;
  if (len <= 4) return 1;
  if (len <= 8) return 2;
  return 3;
}

function matchSingleToken(
  qToken: string,
  qPhon: string,
  cToken: string,
  cPhon: string
): TokenMatchResult | null {
  if (qToken === cToken) {
    return { score: 1.0, kind: 'exact', matchedCompanyToken: cToken };
  }

  if (qToken.length >= 3 && cToken.startsWith(qToken)) {
    const coverage = qToken.length / Math.max(cToken.length, 1);
    return { score: 0.89 + 0.08 * coverage, kind: 'prefix', matchedCompanyToken: cToken };
  }

  if (qPhon.length >= 3 && qPhon === cPhon) {
    return { score: 0.88, kind: 'phonetic', matchedCompanyToken: cToken };
  }

  if (qPhon.length >= 4 && cPhon.startsWith(qPhon)) {
    return { score: 0.8, kind: 'phonetic', matchedCompanyToken: cToken };
  }

  if (qToken.length >= 4 && cToken.includes(qToken)) {
    return { score: 0.77, kind: 'partial', matchedCompanyToken: cToken };
  }

  const maxDist = maxEditsForLength(Math.max(qToken.length, cToken.length));
  if (maxDist > 0) {
    const dist = damerauLevenshtein(qToken, cToken, maxDist);
    const maxLen = Math.max(qToken.length, cToken.length);
    const dice = bigramDice(qToken, cToken);

    if (dist <= maxDist) {
      // Guard 3-4 letter words from loose mismatches unless sharing first char or good bigram overlap
      if (maxLen <= 4 && qToken[0] !== cToken[0] && dice < 0.34) {
        return null;
      }
      if (dist / maxLen <= 0.45) {
        const score = Math.max(0.56, 0.86 - dist * 0.13 + dice * 0.08);
        return { score, kind: 'fuzzy', matchedCompanyToken: cToken };
      }
    }

    if (qPhon.length >= 4 && cPhon.length >= 4) {
      const phonDist = damerauLevenshtein(qPhon, cPhon, 1);
      if (phonDist === 1 && (dice >= 0.28 || qToken[0] === cToken[0])) {
        return { score: 0.69, kind: 'phonetic', matchedCompanyToken: cToken };
      }
    }
  }

  return null;
}

/**
 * Merges adjacent query tokens when their joined form matches a single company token
 * better than matching separately (e.g. "Blue Peak" -> "Bluepeak", "West Brook" -> "Westbrooke").
 */
function buildAdaptiveQueryTokens(
  qCore: string[],
  cTokens: string[],
  cPhonetic: string[]
): string[] {
  if (qCore.length < 2) return qCore;
  const merged: string[] = [];
  let i = 0;

  while (i < qCore.length) {
    if (i < qCore.length - 1) {
      const joined = qCore[i] + qCore[i + 1];
      const joinedPhon = indianPhoneticKey(joined);
      let joinedBest = 0;

      for (let j = 0; j < cTokens.length; j++) {
        const m = matchSingleToken(joined, joinedPhon, cTokens[j], cPhonetic[j]);
        if (m && m.score > joinedBest) joinedBest = m.score;
      }

      if (joinedBest >= 0.78) {
        merged.push(joined);
        i += 2;
        continue;
      }
    }
    merged.push(qCore[i]);
    i++;
  }

  return merged;
}

function findSpansInOriginal(originalText: string, matchedTokens: string[]): HighlightSpan[] {
  if (!originalText || matchedTokens.length === 0) return [];
  const tokenSet = new Set(matchedTokens.map((t) => t.toLowerCase()));
  const spans: HighlightSpan[] = [];
  const wordRe = /[A-Za-z0-9]+/g;
  let m: RegExpExecArray | null;

  while ((m = wordRe.exec(originalText)) !== null) {
    const word = m[0].toLowerCase();
    if (tokenSet.has(word)) {
      spans.push({ start: m.index, end: m.index + m[0].length });
    }
  }
  return spans;
}

interface FieldScoreResult {
  score: number;
  kind: MatchKind;
  confidence: number;
  matchedCount: number;
  totalQueryTokens: number;
  matchedTokens: string[];
  unmatchedTokens: string[];
  correctionHint?: string;
  spans: HighlightSpan[];
}

function scoreNameField(
  originalText: string,
  normText: string,
  coreTokens: string[],
  corePhonetic: string[],
  modifiers: string[],
  compactCore: string,
  qNorm: string,
  qAllTokens: string[],
  qCoreRaw: string[],
  qModifiers: string[],
  qCompactCore: string
): FieldScoreResult | null {
  if (!originalText || coreTokens.length === 0) return null;

  const qTokens = qCoreRaw.length > 0 ? buildAdaptiveQueryTokens(qCoreRaw, coreTokens, corePhonetic) : qAllTokens;
  if (qTokens.length === 0) return null;

  // Compact single-word missing-space match (e.g. "chandikatextiles" -> "chandika textiles")
  if (qTokens.length === 1 && qCompactCore.length >= 8 && compactCore.length >= 8) {
    if (qCompactCore === compactCore) {
      return {
        score: 910,
        kind: 'normalized',
        confidence: 96,
        matchedCount: 1,
        totalQueryTokens: 1,
        matchedTokens: coreTokens,
        unmatchedTokens: [],
        correctionHint: `Matched spaced name "${originalText}"`,
        spans: findSpansInOriginal(originalText, coreTokens),
      };
    }
    const compactDist = damerauLevenshtein(qCompactCore, compactCore, 2);
    if (compactDist <= 2 && compactDist / compactCore.length <= 0.2) {
      return {
        score: 800 - compactDist * 35,
        kind: 'fuzzy',
        confidence: 88 - compactDist * 5,
        matchedCount: 1,
        totalQueryTokens: 1,
        matchedTokens: coreTokens,
        unmatchedTokens: [],
        correctionHint: `Did you mean "${originalText}"?`,
        spans: findSpansInOriginal(originalText, coreTokens),
      };
    }
  }

  // Greedy 1-to-1 matching between adaptive query tokens and company tokens
  const usedCompanyIndices = new Set<number>();
  const tokenOutcomes: Array<{
    qToken: string;
    match: TokenMatchResult | null;
    cIdx: number;
  }> = [];

  for (const qt of qTokens) {
    const qPhon = indianPhoneticKey(qt);
    let bestMatch: TokenMatchResult | null = null;
    let bestIdx = -1;

    for (let j = 0; j < coreTokens.length; j++) {
      if (usedCompanyIndices.has(j)) continue;
      const m = matchSingleToken(qt, qPhon, coreTokens[j], corePhonetic[j]);
      if (m && (!bestMatch || m.score > bestMatch.score)) {
        bestMatch = m;
        bestIdx = j;
      }
    }

    if (bestIdx >= 0) usedCompanyIndices.add(bestIdx);
    tokenOutcomes.push({ qToken: qt, match: bestMatch, cIdx: bestIdx });
  }

  const matched = tokenOutcomes.filter((o) => o.match !== null);
  if (matched.length === 0) return null;

  const avgTokenScore =
    matched.reduce((acc, o) => acc + (o.match?.score ?? 0), 0) / qTokens.length;
  const coverageRatio = matched.length / qTokens.length;

  // Reject weak single-token noise on multi-word queries unless at least one strong core match exists
  const bestTokenScore = Math.max(...matched.map((m) => m.match?.score ?? 0));
  if (qTokens.length === 1 && bestTokenScore < 0.58) return null;
  if (qTokens.length >= 2 && matched.length === 1 && bestTokenScore < 0.80) return null;

  // Determine overall match kind
  const kinds = new Set(matched.map((m) => m.match!.kind));
  let overallKind: MatchKind = 'exact';
  if (matched.length < qTokens.length) {
    overallKind = 'partial';
  } else if (kinds.has('fuzzy')) {
    overallKind = 'fuzzy';
  } else if (kinds.has('phonetic')) {
    overallKind = 'phonetic';
  } else if (kinds.has('partial')) {
    overallKind = 'partial';
  } else if (kinds.has('prefix')) {
    overallKind = 'prefix';
  } else if (normText !== originalText.toLowerCase() && qNorm === normText) {
    overallKind = 'normalized';
  }

  let baseScore = avgTokenScore * 700 + coverageRatio * 200;

  // Exact / normalized full-string bonuses
  if (normText === qNorm) {
    baseScore += 120;
    overallKind = 'exact';
  } else if (qModifiers.length > 0) {
    const modSet = new Set(modifiers);
    let modDelta = 0;
    for (const qm of qModifiers) {
      modDelta += modSet.has(qm) ? 16 : -8;
    }
    baseScore += modDelta;
  }

  // Slight tie-breaker for shorter/cleaner names when core tokens tie (e.g., "Private Limited" vs "India Private Limited")
  baseScore -= Math.max(0, coreTokens.length - matched.length) * 8;

  // Order preservation bonus
  let inOrder = true;
  for (let k = 1; k < matched.length; k++) {
    if (matched[k].cIdx < matched[k - 1].cIdx) {
      inOrder = false;
      break;
    }
  }
  if (inOrder && matched.length >= 2) baseScore += 14;

  // Build correction hint for fuzzy / phonetic fixes
  const correctedPairs = matched.filter(
    (m) =>
      (m.match!.kind === 'fuzzy' || m.match!.kind === 'phonetic') &&
      m.qToken !== m.match!.matchedCompanyToken
  );

  let correctionHint: string | undefined;
  if (correctedPairs.length > 0) {
    const sample = correctedPairs[0];
    const origWord =
      originalText
        .split(/\s+/)
        .find((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '') === sample.match!.matchedCompanyToken) ??
      sample.match!.matchedCompanyToken;
    correctionHint = `Matched "${origWord}" for "${sample.qToken}"`;
  }

  const unmatchedTokens = tokenOutcomes
    .filter((o) => o.match === null)
    .map((o) => o.qToken);
  const matchedCompanyTokens = matched.map((m) => m.match!.matchedCompanyToken);

  const confidence = Math.min(
    100,
    Math.max(45, Math.round((avgTokenScore * 0.72 + coverageRatio * 0.28) * 100))
  );

  return {
    score: baseScore,
    kind: overallKind,
    confidence,
    matchedCount: matched.length,
    totalQueryTokens: qTokens.length,
    matchedTokens: matchedCompanyTokens,
    unmatchedTokens,
    correctionHint,
    spans: findSpansInOriginal(originalText, matchedCompanyTokens),
  };
}

function scoreCinField(
  company: CompanyRecord,
  queryClean: string,
  ocrClean: string,
  looksLikeCin: boolean
): { score: number; kind: MatchKind; confidence: number; hint?: string; spans: HighlightSpan[] } | null {
  if (queryClean.length < 3) return null;
  if (!looksLikeCin && !/\d/.test(queryClean)) return null;

  const cin = company.cinClean;
  const tail = company.cinRegTail;

  if (queryClean === cin) {
    return {
      score: 1050,
      kind: 'exact',
      confidence: 100,
      spans: [{ start: 0, end: company.companyNumber.length }],
    };
  }

  if (ocrClean === cin) {
    return {
      score: 1010,
      kind: 'normalized',
      confidence: 99,
      hint: 'Matched CIN after O/0 & I/1 normalization',
      spans: [{ start: 0, end: company.companyNumber.length }],
    };
  }

  if (queryClean === tail || ocrClean === tail) {
    return {
      score: 960,
      kind: 'exact',
      confidence: 97,
      hint: `Matched registration number ${tail}`,
      spans: [{ start: 15, end: 21 }],
    };
  }

  if (queryClean.length >= 4 && cin.startsWith(queryClean)) {
    return {
      score: 880 + queryClean.length,
      kind: 'prefix',
      confidence: 93,
      spans: [{ start: 0, end: queryClean.length }],
    };
  }

  if (queryClean.length >= 4 && cin.includes(queryClean)) {
    const idx = cin.indexOf(queryClean);
    return {
      score: 830 + queryClean.length,
      kind: 'partial',
      confidence: 90,
      spans: [{ start: idx, end: idx + queryClean.length }],
    };
  }

  if (ocrClean.length >= 12 && ocrClean.length <= 24) {
    const dist = damerauLevenshtein(ocrClean, cin, 2);
    if (dist <= 2) {
      return {
        score: 810 - dist * 55,
        kind: 'fuzzy',
        confidence: 92 - dist * 7,
        hint: `Matched CIN (${dist} character ${dist === 1 ? 'correction' : 'corrections'})`,
        spans: [{ start: 0, end: company.companyNumber.length }],
      };
    }
  }

  if (ocrClean.length >= 5 && ocrClean.length <= 7 && /^\d+$/.test(ocrClean)) {
    const dist = damerauLevenshtein(ocrClean, tail, 1);
    if (dist === 1) {
      return {
        score: 760,
        kind: 'fuzzy',
        confidence: 88,
        hint: `Matched registration number ${tail} (1 digit typo)`,
        spans: [{ start: 15, end: 21 }],
      };
    }
  }

  return null;
}

function evaluateCompany(
  company: CompanyRecord,
  queryInfo: QueryAnalysis
): { ranked: RankedCompany; isFullTokenMatch: boolean } | null {
  const effective = queryInfo.effectiveQuery;
  const qCleanCin = cleanCin(effective);
  const qOcrCin = ocrNormalizeCin(effective);
  const qBreakdown = tokenizeCompanyText(effective);

  const cinMatch = scoreCinField(company, qCleanCin, qOcrCin, queryInfo.looksLikeCin);

  const nameMatch = scoreNameField(
    company.name,
    company.nameNorm,
    company.nameCoreTokens,
    company.nameCorePhonetic,
    company.nameModifiers,
    company.nameCompact,
    qBreakdown.normalized,
    qBreakdown.allTokens,
    qBreakdown.coreTokens,
    qBreakdown.modifiers,
    qBreakdown.compactCore
  );

  const oldMatch = company.oldName
    ? scoreNameField(
        company.oldName,
        company.oldNameNorm,
        company.oldNameCoreTokens,
        company.oldNameCorePhonetic,
        company.oldNameModifiers,
        company.oldNameCompact,
        qBreakdown.normalized,
        qBreakdown.allTokens,
        qBreakdown.coreTokens,
        qBreakdown.modifiers,
        qBreakdown.compactCore
      )
    : null;

  if (!cinMatch && !nameMatch && !oldMatch) return null;

  // Choose primary signal
  if (cinMatch && (!nameMatch || cinMatch.score >= nameMatch.score) && (!oldMatch || cinMatch.score >= oldMatch.score)) {
    return {
      isFullTokenMatch: true,
      ranked: {
        company,
        score: cinMatch.score,
        match: {
          matchedOn: 'cin',
          matchKind: cinMatch.kind,
          confidence: cinMatch.confidence,
          correctionHint: cinMatch.hint,
          matchedTokens: [],
          unmatchedTokens: [],
          nameSpans: [],
          oldNameSpans: [],
          cinSpans: cinMatch.spans,
        },
      },
    };
  }

  const nameScore = nameMatch?.score ?? -1;
  // Slightly weight current name over old name on equal scores, while always promoting oldName hits cleanly
  const oldScore = oldMatch ? oldMatch.score - 5 : -1;

  const isFullName = Boolean(nameMatch && nameMatch.matchedCount === nameMatch.totalQueryTokens);
  const isFullOld = Boolean(oldMatch && oldMatch.matchedCount === oldMatch.totalQueryTokens);

  if (nameMatch && nameScore >= oldScore) {
    const alsoOld = Boolean(oldMatch && oldMatch.matchedCount >= oldMatch.totalQueryTokens);
    const details: MatchDetails = {
      matchedOn: alsoOld ? 'name_and_old' : 'name',
      matchKind: nameMatch.kind,
      confidence: nameMatch.confidence,
      correctionHint: nameMatch.correctionHint,
      matchedTokens: nameMatch.matchedTokens,
      unmatchedTokens: nameMatch.unmatchedTokens,
      nameSpans: nameMatch.spans,
      oldNameSpans: alsoOld && oldMatch ? oldMatch.spans : [],
      cinSpans: [],
    };
    return {
      isFullTokenMatch: isFullName,
      ranked: { company, score: nameScore, match: details },
    };
  }

  if (oldMatch) {
    const details: MatchDetails = {
      matchedOn: 'old_name',
      matchKind: oldMatch.kind,
      confidence: oldMatch.confidence,
      correctionHint:
        oldMatch.correctionHint ?? `Matched former name "${company.oldName}"`,
      matchedTokens: oldMatch.matchedTokens,
      unmatchedTokens: oldMatch.unmatchedTokens,
      nameSpans: [],
      oldNameSpans: oldMatch.spans,
      cinSpans: [],
    };
    return {
      isFullTokenMatch: isFullOld,
      ranked: { company, score: oldScore, match: details },
    };
  }

  return null;
}

function buildSuggestions(
  companies: CompanyRecord[],
  queryInfo: QueryAnalysis
): QuerySuggestion[] {
  const qNorm = tokenizeCompanyText(queryInfo.effectiveQuery);
  const firstToken = qNorm.coreTokens[0] ?? qNorm.allTokens[0] ?? '';

  const candidates: Array<{ name: string; score: number }> = [];
  const seen = new Set<string>();

  if (firstToken.length >= 3) {
    for (const c of companies) {
      for (const ct of c.nameCoreTokens) {
        if (seen.has(ct)) continue;
        const dice = bigramDice(firstToken, ct);
        const dist = damerauLevenshtein(firstToken, ct);
        const score = dice * 2 - dist * 0.25;
        if (dice >= 0.35 || dist <= 3) {
          seen.add(ct);
          candidates.push({ name: c.nameCoreTokens[0], score });
        }
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const dynamic = candidates.slice(0, 2).map((item) => {
    const capitalized = item.name.charAt(0).toUpperCase() + item.name.slice(1);
    return {
      label: capitalized,
      query: capitalized,
      reason: 'Closest registered name stem',
    };
  });

  const fallbacks: QuerySuggestion[] = [
    {
      label: 'Vasundhra Chemicals',
      query: 'Vasundhara',
      reason: 'Try phonetic / typo recovery',
    },
    {
      label: 'Everline Foods (old name)',
      query: 'Everline Foods',
      reason: 'Search by former registered name',
    },
    {
      label: 'Manthan Logistics (5 entities)',
      query: 'Manthan Logistics',
      reason: 'Compare homonyms across states',
    },
    {
      label: 'U63241UP2023PTC100000',
      query: 'U63241UP2023PTC100000',
      reason: 'Exact 21-digit CIN lookup',
    },
  ];

  const combined = [...dynamic, ...fallbacks];
  const unique = new Map<string, QuerySuggestion>();
  for (const s of combined) {
    if (!unique.has(s.query.toLowerCase())) {
      unique.set(s.query.toLowerCase(), s);
    }
  }
  return Array.from(unique.values()).slice(0, 4);
}

function applySort(list: RankedCompany[], sort: SearchFilters['sort']): RankedCompany[] {
  const copy = [...list];
  switch (sort) {
    case 'name_asc':
      return copy.sort(
        (a, b) =>
          a.company.name.localeCompare(b.company.name) ||
          a.company.companyNumber.localeCompare(b.company.companyNumber)
      );
    case 'incorporated_desc':
      return copy.sort(
        (a, b) =>
          b.company.incorporated.localeCompare(a.company.incorporated) ||
          a.company.name.localeCompare(b.company.name)
      );
    case 'incorporated_asc':
      return copy.sort(
        (a, b) =>
          a.company.incorporated.localeCompare(b.company.incorporated) ||
          a.company.name.localeCompare(b.company.name)
      );
    case 'capital_desc':
      return copy.sort(
        (a, b) =>
          b.company.paidUpCapitalInr - a.company.paidUpCapitalInr ||
          a.company.name.localeCompare(b.company.name)
      );
    case 'relevance':
    default:
      return copy.sort(
        (a, b) =>
          b.score - a.score ||
          a.company.name.localeCompare(b.company.name) ||
          a.company.companyNumber.localeCompare(b.company.companyNumber)
      );
  }
}

export function searchCompanies(
  companies: CompanyRecord[],
  rawQuery: string,
  filters: SearchFilters
): SearchResponse {
  const queryInfo = analyzeQuery(rawQuery);

  let baseMatches: RankedCompany[] = [];
  let partialMatchWarning: string | null = null;

  if (queryInfo.isEmpty) {
    baseMatches = companies.map((company) => ({
      company,
      score: 100,
      match: {
        matchedOn: 'name',
        matchKind: 'exact',
        confidence: 100,
        matchedTokens: [],
        unmatchedTokens: [],
        nameSpans: [],
        oldNameSpans: [],
        cinSpans: [],
      },
    }));
  } else {
    const evaluated = companies
      .map((c) => evaluateCompany(c, queryInfo))
      .filter((x): x is { ranked: RankedCompany; isFullTokenMatch: boolean } => x !== null);

    const fullMatches = evaluated.filter((e) => e.isFullTokenMatch).map((e) => e.ranked);

    if (fullMatches.length > 0) {
      baseMatches = fullMatches;
    } else if (evaluated.length > 0) {
      baseMatches = evaluated.map((e) => e.ranked);
      const missing = evaluated[0].ranked.match.unmatchedTokens;
      if (missing.length > 0) {
        partialMatchWarning = `No entity matched every word (${missing.map((w) => `"${w}"`).join(', ')}) — showing closest partial matches.`;
      }
    }
  }

  const stateSet = new Set(filters.states);
  const statusSet = new Set(filters.statuses);

  // Compute accurate facet counts before applying the orthogonal filter
  const statusCounts: Record<CompanyStatus | 'All', number> = {
    All: 0,
    Active: 0,
    Amalgamated: 0,
    'Under Liquidation': 0,
    'Strike Off': 0,
  };
  const stateCounts: Record<string, number> = {};

  for (const item of baseMatches) {
    const c = item.company;
    if (filters.oldNameOnly && !c.oldName) continue;

    if (stateSet.size === 0 || stateSet.has(c.state)) {
      statusCounts.All++;
      statusCounts[c.status]++;
    }
    if (statusSet.size === 0 || statusSet.has(c.status)) {
      stateCounts[c.state] = (stateCounts[c.state] ?? 0) + 1;
    }
  }

  const filtered = baseMatches.filter(({ company }) => {
    if (stateSet.size > 0 && !stateSet.has(company.state)) return false;
    if (statusSet.size > 0 && !statusSet.has(company.status)) return false;
    if (filters.oldNameOnly && !company.oldName) return false;
    return true;
  });

  const effectiveSort: SearchFilters['sort'] =
    queryInfo.isEmpty && filters.sort === 'relevance' ? 'name_asc' : filters.sort;
  const sorted = applySort(filtered, effectiveSort);

  // Detect if multiple entities in results share an identical name
  const nameInResultsCount = new Map<string, number>();
  for (const r of sorted) {
    nameInResultsCount.set(
      r.company.nameLower,
      (nameInResultsCount.get(r.company.nameLower) ?? 0) + 1
    );
  }
  const hasHomonymsInResults = Array.from(nameInResultsCount.values()).some((n) => n > 1);

  const oldNameMatchCount = sorted.filter(
    (r) => r.match.matchedOn === 'old_name' || r.match.matchedOn === 'name_and_old'
  ).length;

  const filterRelaxations = {
    clearStateCount:
      stateSet.size > 0
        ? baseMatches.filter(
            ({ company }) =>
              (statusSet.size === 0 || statusSet.has(company.status)) &&
              (!filters.oldNameOnly || Boolean(company.oldName))
          ).length
        : null,
    clearStatusCount:
      statusSet.size > 0
        ? baseMatches.filter(
            ({ company }) =>
              (stateSet.size === 0 || stateSet.has(company.state)) &&
              (!filters.oldNameOnly || Boolean(company.oldName))
          ).length
        : null,
    clearOldOnlyCount: filters.oldNameOnly
      ? baseMatches.filter(
          ({ company }) =>
            (stateSet.size === 0 || stateSet.has(company.state)) &&
            (statusSet.size === 0 || statusSet.has(company.status))
        ).length
      : null,
    clearAllCount: baseMatches.length,
  };

  const suggestions =
    sorted.length === 0 && !queryInfo.isEmpty ? buildSuggestions(companies, queryInfo) : [];

  return {
    results: sorted,
    totalMatchedBeforeFilters: baseMatches.length,
    statusCounts,
    stateCounts,
    oldNameMatchCount,
    queryInfo,
    suggestions,
    filterRelaxations,
    hasHomonymsInResults,
    partialMatchWarning,
  };
}
