// Maps each company status to its color styling and short CA/legal due-diligence explanation.
import type { CompanyStatus } from './search/types';

export interface StatusTheme {
  status: CompanyStatus;
  label: string;
  shortLabel: string;
  pillClasses: string;
  dotClasses: string;
  stageGradient: string;
  spotGlow: string;
  borderHover: string;
  accentText: string;
  dueDiligenceNote: string;
}

export const STATUS_THEMES: Record<CompanyStatus, StatusTheme> = {
  Active: {
    status: 'Active',
    label: 'Active',
    shortLabel: 'Active',
    pillClasses: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    dotClasses: 'bg-emerald-500',
    stageGradient: 'from-emerald-50/70 via-white to-slate-50/80',
    spotGlow: 'bg-emerald-200/45',
    borderHover: 'hover:border-emerald-300/90',
    accentText: 'text-emerald-700',
    dueDiligenceNote:
      'Active on the corporate register and eligible to file returns, enter contracts, and raise capital.',
  },
  Amalgamated: {
    status: 'Amalgamated',
    label: 'Amalgamated',
    shortLabel: 'Amalgamated',
    pillClasses: 'bg-sky-50 text-sky-800 border-sky-200/90',
    dotClasses: 'bg-sky-500',
    stageGradient: 'from-sky-50/75 via-white to-indigo-50/50',
    spotGlow: 'bg-sky-200/45',
    borderHover: 'hover:border-sky-300/90',
    accentText: 'text-sky-700',
    dueDiligenceNote:
      'Merged into a transferee company under a court or NCLT scheme; trace successor entity before contracting.',
  },
  'Under Liquidation': {
    status: 'Under Liquidation',
    label: 'Under Liquidation',
    shortLabel: 'Liquidation',
    pillClasses: 'bg-amber-50 text-amber-900 border-amber-300/80',
    dotClasses: 'bg-amber-500',
    stageGradient: 'from-amber-50/70 via-white to-orange-50/40',
    spotGlow: 'bg-amber-200/45',
    borderHover: 'hover:border-amber-300/90',
    accentText: 'text-amber-800',
    dueDiligenceNote:
      'Winding-up proceedings underway; transactions require liquidator authorization and IBC/MCA verification.',
  },
  'Strike Off': {
    status: 'Strike Off',
    label: 'Strike Off',
    shortLabel: 'Strike Off',
    pillClasses: 'bg-rose-50 text-rose-800 border-rose-200/90',
    dotClasses: 'bg-rose-500',
    stageGradient: 'from-rose-50/70 via-white to-slate-50/70',
    spotGlow: 'bg-rose-200/45',
    borderHover: 'hover:border-rose-300/90',
    accentText: 'text-rose-700',
    dueDiligenceNote:
      'Removed from the register of companies under Section 248; cannot conduct active business unless restored.',
  },
};

export const ALL_STATUSES: CompanyStatus[] = [
  'Active',
  'Amalgamated',
  'Under Liquidation',
  'Strike Off',
];

export function getStatusTheme(status: CompanyStatus): StatusTheme {
  return STATUS_THEMES[status];
}
