// Shared TypeScript interfaces and types for company records, search filters, highlights, and ranked results.
export type CompanyStatus = 'Active' | 'Amalgamated' | 'Under Liquidation' | 'Strike Off';

export type SortOption =
  | 'relevance'
  | 'name_asc'
  | 'incorporated_desc'
  | 'incorporated_asc'
  | 'capital_desc';

export interface CompanyRecord {
  companyNumber: string;
  name: string;
  oldName: string;
  state: string;
  incorporated: string;
  incorporatedYear: number;
  status: CompanyStatus;
  paidUpCapitalInr: number;

  // Precomputed search index fields
  cinClean: string;
  cinRegTail: string;
  cinStateCode: string;
  nameLower: string;
  nameNorm: string;
  nameCoreTokens: string[];
  nameCorePhonetic: string[];
  nameModifiers: string[];
  nameCompact: string;
  oldNameLower: string;
  oldNameNorm: string;
  oldNameCoreTokens: string[];
  oldNameCorePhonetic: string[];
  oldNameModifiers: string[];
  oldNameCompact: string;
  homonymCount: number;
}

export type MatchField = 'cin' | 'name' | 'old_name' | 'name_and_old';

export type MatchKind =
  | 'exact'
  | 'normalized'
  | 'prefix'
  | 'phonetic'
  | 'fuzzy'
  | 'partial';

export interface HighlightSpan {
  start: number;
  end: number;
}

export interface MatchDetails {
  matchedOn: MatchField;
  matchKind: MatchKind;
  confidence: number;
  correctionHint?: string;
  matchedTokens: string[];
  unmatchedTokens: string[];
  nameSpans: HighlightSpan[];
  oldNameSpans: HighlightSpan[];
  cinSpans: HighlightSpan[];
}

export interface RankedCompany {
  company: CompanyRecord;
  score: number;
  match: MatchDetails;
}

export interface SearchFilters {
  states: string[];
  statuses: CompanyStatus[];
  oldNameOnly: boolean;
  sort: SortOption;
}

export interface QuerySuggestion {
  label: string;
  query: string;
  reason: string;
}

export interface QueryAnalysis {
  raw: string;
  trimmed: string;
  effectiveQuery: string;
  isEmpty: boolean;
  isVeryLong: boolean;
  wasTruncated: boolean;
  originalLength: number;
  extractedCin: string | null;
  looksLikeCin: boolean;
  detectedStateIntent: string | null;
  detectedStatusIntent: CompanyStatus | null;
}

export interface FilterRelaxationCounts {
  clearStateCount: number | null;
  clearStatusCount: number | null;
  clearOldOnlyCount: number | null;
  clearAllCount: number;
}

export interface SearchResponse {
  results: RankedCompany[];
  totalMatchedBeforeFilters: number;
  statusCounts: Record<CompanyStatus | 'All', number>;
  stateCounts: Record<string, number>;
  oldNameMatchCount: number;
  queryInfo: QueryAnalysis;
  suggestions: QuerySuggestion[];
  filterRelaxations: FilterRelaxationCounts;
  hasHomonymsInResults: boolean;
  partialMatchWarning: string | null;
}
