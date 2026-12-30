// Parses the 600-company CSV dataset and builds precomputed phonetic tokens, CIN tails, and same-name counts.
import companiesCsv from './companies.csv?raw';
import { cleanCin, indianPhoneticKey, tokenizeCompanyText } from '../lib/search/normalize';
import type { CompanyRecord, CompanyStatus } from '../lib/search/types';

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

export function parseCompaniesCsv(csvText: string): CompanyRecord[] {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const rawRows: Omit<CompanyRecord, 'homonymCount'>[] = [];
  const nameCounts = new Map<string, number>();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = parseCsvLine(line);
    if (cols.length < 7) continue;

    const companyNumber = cols[0].trim();
    const name = cols[1].trim();
    const oldName = cols[2].trim();
    const state = cols[3].trim();
    const incorporated = cols[4].trim();
    const status = cols[5].trim() as CompanyStatus;
    const paidUpCapitalInr = Number(cols[6].trim()) || 0;

    const cinClean = cleanCin(companyNumber);
    const cinRegTail = cinClean.slice(-6);
    const cinStateCode = cinClean.slice(6, 8);
    const incorporatedYear = Number(incorporated.slice(0, 4)) || 0;

    const nameTokens = tokenizeCompanyText(name);
    const oldTokens = tokenizeCompanyText(oldName);

    const nameLower = name.toLowerCase();
    nameCounts.set(nameLower, (nameCounts.get(nameLower) ?? 0) + 1);

    rawRows.push({
      companyNumber,
      name,
      oldName,
      state,
      incorporated,
      incorporatedYear,
      status,
      paidUpCapitalInr,
      cinClean,
      cinRegTail,
      cinStateCode,
      nameLower,
      nameNorm: nameTokens.normalized,
      nameCoreTokens: nameTokens.coreTokens,
      nameCorePhonetic: nameTokens.coreTokens.map(indianPhoneticKey),
      nameModifiers: nameTokens.modifiers,
      nameCompact: nameTokens.compactCore,
      oldNameLower: oldName.toLowerCase(),
      oldNameNorm: oldTokens.normalized,
      oldNameCoreTokens: oldTokens.coreTokens,
      oldNameCorePhonetic: oldTokens.coreTokens.map(indianPhoneticKey),
      oldNameModifiers: oldTokens.modifiers,
      oldNameCompact: oldTokens.compactCore,
    });
  }

  return rawRows.map((row) => ({
    ...row,
    homonymCount: nameCounts.get(row.nameLower) ?? 1,
  }));
}

export const ALL_COMPANIES: CompanyRecord[] = parseCompaniesCsv(companiesCsv);

export const ALL_STATES: string[] = Array.from(
  new Set(ALL_COMPANIES.map((c) => c.state))
).sort((a, b) => a.localeCompare(b));

export const TOTAL_COMPANIES = ALL_COMPANIES.length;
export const COMPANIES_WITH_OLD_NAME = ALL_COMPANIES.filter((c) => c.oldName.length > 0).length;
