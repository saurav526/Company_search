// Decodes 21-character Indian CINs, formats INR currency and dates, and converts filtered records into CSV text.
import type { CompanyRecord } from './search/types';

export interface DecodedCin {
  raw: string;
  valid: boolean;
  listingCode: 'L' | 'U' | string;
  listingLabel: string;
  nicCode: string;
  rocStateCode: string;
  incorporationYear: string;
  companyClassCode: 'PTC' | 'PLC' | string;
  companyClassLabel: string;
  registrationNumber: string;
}

const STATE_CODE_NAMES: Record<string, string> = {
  DL: 'ROC Delhi',
  GJ: 'ROC Ahmedabad (Gujarat)',
  KA: 'ROC Bengaluru (Karnataka)',
  KL: 'ROC Ernakulam (Kerala)',
  MH: 'ROC Mumbai / Pune (Maharashtra)',
  RJ: 'ROC Jaipur (Rajasthan)',
  TG: 'ROC Hyderabad (Telangana)',
  TN: 'ROC Chennai / Coimbatore (Tamil Nadu)',
  UP: 'ROC Kanpur (Uttar Pradesh)',
  WB: 'ROC Kolkata (West Bengal)',
};

const CIN_REGEX = /^([LU])(\d{5})([A-Z]{2})(\d{4})(PTC|PLC)(\d{6})$/;

export function decodeCin(cin: string): DecodedCin {
  const clean = cin.trim().toUpperCase();
  const match = CIN_REGEX.exec(clean);
  if (!match) {
    return {
      raw: clean,
      valid: false,
      listingCode: '',
      listingLabel: 'Unknown',
      nicCode: '',
      rocStateCode: '',
      incorporationYear: '',
      companyClassCode: '',
      companyClassLabel: 'Unknown',
      registrationNumber: '',
    };
  }

  const [, listingCode, nicCode, rocStateCode, incorporationYear, companyClassCode, registrationNumber] =
    match;

  return {
    raw: clean,
    valid: true,
    listingCode,
    listingLabel: listingCode === 'L' ? 'Listed' : 'Unlisted',
    nicCode,
    rocStateCode,
    incorporationYear,
    companyClassCode,
    companyClassLabel:
      companyClassCode === 'PTC' ? 'Private Limited (PTC)' : 'Public Limited (PLC)',
    registrationNumber,
  };
}

export function getRocOfficeLabel(stateCode: string): string {
  return STATE_CODE_NAMES[stateCode.toUpperCase()] ?? `ROC ${stateCode.toUpperCase()}`;
}

export function formatInrCompact(amount: number): string {
  if (!Number.isFinite(amount)) return '—';
  if (amount >= 1_00_00_000) {
    const cr = amount / 1_00_00_000;
    return `₹${cr.toFixed(2)} Cr`;
  }
  if (amount >= 1_00_000) {
    const lakhs = amount / 1_00_000;
    return `₹${lakhs.toFixed(2)} L`;
  }
  return formatInrExact(amount);
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatInrExact(amount: number): string {
  if (!Number.isFinite(amount)) return '—';
  return inrFormatter.format(amount);
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatIncorporationDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const month = MONTH_NAMES[monthIdx];
  if (!month || Number.isNaN(day) || Number.isNaN(year)) return isoDate;
  return `${String(day).padStart(2, '0')} ${month} ${year}`;
}

export function getCompanyAgeLabel(isoDate: string, referenceYear = 2026): string {
  const year = Number(isoDate.slice(0, 4));
  if (Number.isNaN(year)) return '';
  const diff = Math.max(0, referenceYear - year);
  if (diff === 0) return '<1 yr';
  if (diff === 1) return '1 yr';
  return `${diff} yrs`;
}

function escapeCsvField(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function companiesToCsv(companies: CompanyRecord[]): string {
  const header = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr';
  const rows = companies.map((c) =>
    [
      escapeCsvField(c.companyNumber),
      escapeCsvField(c.name),
      escapeCsvField(c.oldName),
      escapeCsvField(c.state),
      escapeCsvField(c.incorporated),
      escapeCsvField(c.status),
      escapeCsvField(c.paidUpCapitalInr),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}
