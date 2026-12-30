// Extracts user intent, builds grounded registry context for Gemini, and provides a prompt-adaptive local analytics engine.
import {
  decodeCin,
  formatIncorporationDate,
  formatInrCompact,
  formatInrExact,
  getRocOfficeLabel,
} from '../formatters';
import { searchCompanies } from '../search/engine';
import type {
  CompanyRecord,
  CompanyStatus,
  SearchFilters,
} from '../search/types';
import { ALL_STATUSES, getStatusTheme } from '../statusTheme';

export interface SuggestedFilterAction {
  label: string;
  query: string;
  filters: SearchFilters;
  compareCins?: string[];
}

export interface GroundedRetrieval {
  cleanedQuery: string;
  states: string[];
  statuses: CompanyStatus[];
  oldNameOnly: boolean;
  capitalMinInr: number | null;
  capitalMaxInr: number | null;
  yearMin: number | null;
  yearMax: number | null;
  exactYear: number | null;
  wantsCompare: boolean;
  wantsDecodeCin: string | null;
  wantsStatusExplain: CompanyStatus | null;
  matchedCompanies: CompanyRecord[];
  totalMatched: number;
  suggestedAction?: SuggestedFilterAction;
}

const STATE_ABBR: Record<string, string> = {
  dl: 'Delhi',
  gj: 'Gujarat',
  ka: 'Karnataka',
  kl: 'Kerala',
  mh: 'Maharashtra',
  rj: 'Rajasthan',
  tn: 'Tamil Nadu',
  tg: 'Telangana',
  up: 'Uttar Pradesh',
  wb: 'West Bengal',
};

const NL_FILLER_RE =
  /\b(please|pls|hey|hi|hello|can|you|could|would|will|find|search|show|give|me|all|list|get|tell|about|what|which|who|where|how|many|much|are|is|were|was|do|does|did|have|has|had|companies|company|entities|entity|firm|firms|called|named|registered|previously|formerly|used|to|be|known|as|under|with|having|paid|up|capital|above|over|more|than|below|less|incorporated|incorporation|date|year|after|before|since|in|from|by|on|at|per|each|out|into|onto|and|or|vs|versus|the|for|of|a|an|this|that|these|those|them|their|among|using|compare|difference|differences|between|apart|decode|explain|describe|analyze|analyse|define|mean|meaning|due|diligence|why|nothing|match|zero|results|status|statuses|state|states|oldest|newest|latest|earliest|youngest|highest|largest|biggest|maximum|max|most|top|lowest|smallest|minimum|min|least|fewest|total|sum|average|avg|breakdown|summary|summarize|overview|count|number|rank|ranking|only|just|any|some|present|exist|there|one|ones)\b/gi;

function parseCapitalBound(text: string): { min: number | null; max: number | null } {
  const aboveRe =
    /(?:above|over|greater than|more than|at least|>=?|min)\s*₹?\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|l|lakh|lakhs)/i;
  const belowRe =
    /(?:below|under|less than|<=?|max)\s*₹?\s*(\d+(?:\.\d+)?)\s*(cr|crore|crores|l|lakh|lakhs)/i;

  const toInr = (numStr: string, unit: string) => {
    const val = Number(numStr);
    if (!Number.isFinite(val)) return null;
    return unit.toLowerCase().startsWith('c') ? val * 1_00_00_000 : val * 1_00_000;
  };

  const above = aboveRe.exec(text);
  const below = belowRe.exec(text);

  return {
    min: above ? toInr(above[1], above[2]) : null,
    max: below ? toInr(below[1], below[2]) : null,
  };
}

function extractTopN(prompt: string, fallback = 5): number {
  const m = /\btop\s+(\d{1,2})\b/i.exec(prompt);
  if (m) return Math.min(12, Math.max(1, Number(m[1])));
  return fallback;
}

function computeDatasetSummary(companies: CompanyRecord[]) {
  const byState = new Map<string, number>();
  const byStatus = new Map<CompanyStatus, number>();
  let totalCapital = 0;
  let oldNameCount = 0;

  let oldest = companies[0];
  let newest = companies[0];
  let highestCap = companies[0];
  let lowestCap = companies[0];

  for (const c of companies) {
    byState.set(c.state, (byState.get(c.state) ?? 0) + 1);
    byStatus.set(c.status, (byStatus.get(c.status) ?? 0) + 1);
    totalCapital += c.paidUpCapitalInr;
    if (c.oldName) oldNameCount++;

    if (c.incorporated < oldest.incorporated) oldest = c;
    if (c.incorporated > newest.incorporated) newest = c;
    if (c.paidUpCapitalInr > highestCap.paidUpCapitalInr) highestCap = c;
    if (c.paidUpCapitalInr < lowestCap.paidUpCapitalInr) lowestCap = c;
  }

  return {
    total: companies.length,
    byState: Array.from(byState.entries()).sort((a, b) => b[1] - a[1]),
    byStatus: Array.from(byStatus.entries()),
    totalCapital,
    avgCapital: companies.length ? totalCapital / companies.length : 0,
    oldNameCount,
    oldest,
    newest,
    highestCap,
    lowestCap,
  };
}

export function retrieveGroundedContext(
  prompt: string,
  allCompanies: CompanyRecord[],
  allStates: string[],
  previousContextCompanies: CompanyRecord[] = []
): GroundedRetrieval {
  const lower = prompt.toLowerCase();

  // 1. Detect explicit CIN
  const cinMatch = /\b[LU]\d{5}[A-Z]{2}\d{4}P[LT]C\d{6}\b/i.exec(prompt);
  const explicitCin = cinMatch ? cinMatch[0].toUpperCase() : null;

  // 2. Detect states
  const states: string[] = [];
  for (const st of allStates) {
    if (lower.includes(st.toLowerCase())) {
      states.push(st);
    }
  }
  if (states.length === 0) {
    const words = lower.match(/\b[a-z]{2}\b/g) ?? [];
    for (const w of words) {
      if (STATE_ABBR[w] && !states.includes(STATE_ABBR[w])) {
        states.push(STATE_ABBR[w]);
      }
    }
  }

  // 3. Detect statuses
  const statuses: CompanyStatus[] = [];
  if (/\bactive\b/i.test(lower)) statuses.push('Active');
  if (/\bamalgamat/i.test(lower)) statuses.push('Amalgamated');
  if (/\bliquidat/i.test(lower)) statuses.push('Under Liquidation');
  if (/\bstrike\s*off|struck\s*off/i.test(lower)) statuses.push('Strike Off');

  // 4. Detect old-name intent
  const oldNameOnly =
    /\b(old name|former(?:ly)?|previous(?:ly)?|used to be|renamed|name change)\b/i.test(lower);

  // 5. Capital & year constraints
  const cap = parseCapitalBound(prompt);
  const afterYear = /\b(?:after|since|from)\s+(19\d{2}|20\d{2})\b/i.exec(prompt);
  const beforeYear = /\b(?:before|until|up to)\s+(19\d{2}|20\d{2})\b/i.exec(prompt);
  const exactYearMatch = !afterYear && !beforeYear ? /\b(?:in|year)\s+(19\d{2}|20\d{2})\b/i.exec(prompt) : null;
  const yearMin = afterYear ? Number(afterYear[1]) : null;
  const yearMax = beforeYear ? Number(beforeYear[1]) : null;
  const exactYear = exactYearMatch ? Number(exactYearMatch[1]) : null;

  const wantsCompare = /\b(compare|tell apart|difference|differences|homonym|same name|similar)\b/i.test(lower);
  const wantsDecodeCin =
    /\bdecode|anatomy|break\s*down|structure\b/i.test(lower) && explicitCin ? explicitCin : null;

  let wantsStatusExplain: CompanyStatus | null = null;
  if (/\b(mean|meaning|define|explain|due diligence)\b/i.test(lower) && statuses.length > 0) {
    wantsStatusExplain = statuses[0];
  }

  // 6. Extract search phrase (quoted string first, otherwise stripped NL query)
  const quoted = /["'“]([^"'”]{2,120})["'”]/.exec(prompt);
  let cleanedQuery = '';
  if (explicitCin) {
    cleanedQuery = explicitCin;
  } else if (quoted) {
    cleanedQuery = quoted[1].trim();
  } else {
    let stripped = prompt
      .replace(/(?:above|over|greater than|more than|below|under|less than)\s*₹?\s*\d+(?:\.\d+)?\s*(?:cr|crore|crores|l|lakh|lakhs)/gi, ' ')
      .replace(/(?:after|since|before|until|in|year)\s+\d{4}/gi, ' ')
      .replace(/\btop\s+\d{1,2}\b/gi, ' ');
    for (const st of states) {
      stripped = stripped.replace(new RegExp(`\\b${st}\\b`, 'gi'), ' ');
    }
    for (const status of statuses) {
      stripped = stripped.replace(new RegExp(status, 'gi'), ' ');
    }
    for (const abbr of Object.keys(STATE_ABBR)) {
      stripped = stripped.replace(new RegExp(`\\b${abbr}\\b`, 'gi'), ' ');
    }
    stripped = stripped
      .replace(/[-–—]+/g, ' ')
      .replace(NL_FILLER_RE, ' ')
      .replace(/[?!.,:;]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (stripped.length >= 3) {
      cleanedQuery = stripped;
    }
  }

  // Follow-up pronoun reference ("which of these", "compare them", "among those")
  const refersToPrevious =
    previousContextCompanies.length > 0 &&
    !cleanedQuery &&
    /\b(these|those|them|above|previous|among them|out of these)\b/i.test(lower);

  const searchPool = refersToPrevious ? previousContextCompanies : allCompanies;

  // Determine sort preference from prompt
  let sort: SearchFilters['sort'] = 'relevance';
  if (/\b(highest|largest|biggest|maximum|max|most capital|top\s+\d*)\b/i.test(lower) || cap.min !== null) {
    sort = 'capital_desc';
  } else if (/\b(oldest|earliest|first incorporated)\b/i.test(lower)) {
    sort = 'incorporated_asc';
  } else if (/\b(newest|latest|recent|youngest)\b/i.test(lower)) {
    sort = 'incorporated_desc';
  }

  const filters: SearchFilters = {
    states,
    statuses,
    oldNameOnly: oldNameOnly && !cleanedQuery,
    sort,
  };

  const searchRes = searchCompanies(searchPool, cleanedQuery, filters);

  // Apply extra numeric constraints (capital / year) and lowest capital if asked
  let constrained = searchRes.results
    .map((r) => r.company)
    .filter((c) => {
      if (cap.min !== null && c.paidUpCapitalInr < cap.min) return false;
      if (cap.max !== null && c.paidUpCapitalInr > cap.max) return false;
      if (yearMin !== null && c.incorporatedYear < yearMin) return false;
      if (yearMax !== null && c.incorporatedYear > yearMax) return false;
      if (exactYear !== null && c.incorporatedYear !== exactYear) return false;
      return true;
    });

  if (/\b(lowest|smallest|minimum|min|least)\b/i.test(lower) && /\bcapital\b/i.test(lower)) {
    constrained = [...constrained].sort((a, b) => a.paidUpCapitalInr - b.paidUpCapitalInr);
  } else if (oldNameOnly && cleanedQuery) {
    constrained = [...constrained].sort(
      (a, b) => Number(Boolean(b.oldName)) - Number(Boolean(a.oldName))
    );
  }

  const limit = extractTopN(prompt, 12);
  const topMatches = constrained.slice(0, Math.max(limit, 12));

  let suggestedAction: SuggestedFilterAction | undefined;
  if (constrained.length > 0 && (cleanedQuery || states.length > 0 || statuses.length > 0 || oldNameOnly || cap.min !== null)) {
    const compareCins =
      wantsCompare && constrained.length >= 2
        ? constrained.slice(0, 3).map((c) => c.companyNumber)
        : undefined;
    suggestedAction = {
      label: compareCins
        ? `Compare top ${compareCins.length} side-by-side`
        : `Apply to registry (${constrained.length})`,
      query: cleanedQuery,
      filters,
      compareCins,
    };
  }

  return {
    cleanedQuery,
    states,
    statuses,
    oldNameOnly,
    capitalMinInr: cap.min,
    capitalMaxInr: cap.max,
    yearMin,
    yearMax,
    exactYear,
    wantsCompare,
    wantsDecodeCin,
    wantsStatusExplain,
    matchedCompanies: topMatches,
    totalMatched: constrained.length,
    suggestedAction,
  };
}

export function buildGeminiContextString(
  retrieval: GroundedRetrieval,
  allCompanies: CompanyRecord[],
  activeQuery: string,
  activeFilters: SearchFilters
): string {
  const summary = computeDatasetSummary(allCompanies);
  const stateBreakdown = summary.byState.map(([st, n]) => `${st}: ${n}`).join(', ');
  const statusBreakdown = summary.byStatus.map(([st, n]) => `${st}: ${n}`).join(', ');

  const lines = [
    `Registry Overview: ${summary.total} total entities | Statuses: ${statusBreakdown} | Former Names: ${summary.oldNameCount}`,
    `State Distribution: ${stateBreakdown}`,
    `Aggregate Paid-Up Capital: Total ${formatInrCompact(summary.totalCapital)} (${formatInrExact(summary.totalCapital)}) | Average ${formatInrCompact(Math.round(summary.avgCapital))}`,
    `Registry Extremes: Oldest=${summary.oldest.name} (${summary.oldest.companyNumber}, ${summary.oldest.incorporated}) | Newest=${summary.newest.name} (${summary.newest.companyNumber}, ${summary.newest.incorporated}) | HighestCapital=${summary.highestCap.name} (${summary.highestCap.companyNumber}, ${formatInrCompact(summary.highestCap.paidUpCapitalInr)}) | LowestCapital=${summary.lowestCap.name} (${summary.lowestCap.companyNumber}, ${formatInrCompact(summary.lowestCap.paidUpCapitalInr)})`,
    `Active UI State: query="${activeQuery}", states=${JSON.stringify(activeFilters.states)}, statuses=${JSON.stringify(activeFilters.statuses)}, oldNameOnly=${activeFilters.oldNameOnly}`,
    `Prompt Query & Filters: query="${retrieval.cleanedQuery}", states=${JSON.stringify(retrieval.states)}, statuses=${JSON.stringify(retrieval.statuses)}, totalMatched=${retrieval.totalMatched}`,
    '',
    `Grounded Matching Records (${retrieval.matchedCompanies.length} of ${retrieval.totalMatched}):`,
  ];

  retrieval.matchedCompanies.slice(0, 15).forEach((c, idx) => {
    lines.push(
      `${idx + 1}. CIN=${c.companyNumber} | Name=${c.name} | OldName=${c.oldName || 'None'} | State=${c.state} | Incorporated=${c.incorporated} | Status=${c.status} | PaidUpCapital=${formatInrExact(c.paidUpCapitalInr)} (${formatInrCompact(c.paidUpCapitalInr)}) | SameNameCount=${c.homonymCount}`
    );
  });

  if (retrieval.matchedCompanies.length === 0) {
    lines.push('No matching entity rows for the extracted query tokens.');
  }

  return lines.join('\n');
}

export function runDynamicLocalCopilot(
  prompt: string,
  allCompanies: CompanyRecord[],
  allStates: string[],
  previousContextCompanies: CompanyRecord[] = []
): {
  reply: string;
  companies: CompanyRecord[];
  suggestedAction?: SuggestedFilterAction;
} {
  const lower = prompt.trim().toLowerCase();
  const retrieval = retrieveGroundedContext(
    prompt,
    allCompanies,
    allStates,
    previousContextCompanies
  );

  // 1. Conversational greetings & capability questions
  if (
    /^(hi|hello|hey|good\s*(morning|afternoon|evening)|help|what can you do|who are you)[!?. ]*$/i.test(
      lower
    )
  ) {
    return {
      reply: [
        'Hello — I am **FileSure AI** over this 600-company Indian registry.',
        'Ask me anything specific about the data, for example:',
        '• Search by **name, spelling mistake, former name, or CIN** (e.g. *"Find Vasundhara Chemicals"* or *"Who used to be Everline Foods?"*)',
        '• Run **state, status, capital, or incorporation analytics** (e.g. *"Which state has the most Strike Off companies?"* or *"Top 3 companies by capital in Gujarat"*)',
        '• **Disambiguate duplicate names** or **decode CINs** (e.g. *"Compare Manthan Logistics in Telangana"* or *"Decode U63241UP2023PTC100000"*).',
      ].join('\n'),
      companies: [],
    };
  }

  // 2. Status due-diligence explanation
  if (retrieval.wantsStatusExplain && !retrieval.cleanedQuery) {
    const bullets = retrieval.statuses.map((st) => {
      const theme = getStatusTheme(st);
      const count = allCompanies.filter((c) => c.status === st).length;
      return `• **${st}** (${count} of ${allCompanies.length} companies): ${theme.dueDiligenceNote}`;
    });
    return {
      reply: `Here is what ${retrieval.statuses.join(' & ')} mean for CA and legal due diligence:\n\n${bullets.join('\n')}`,
      companies: [],
      suggestedAction: retrieval.suggestedAction,
    };
  }

  // 3. CIN anatomy decoding
  if (retrieval.wantsDecodeCin) {
    const decoded = decodeCin(retrieval.wantsDecodeCin);
    const exact = allCompanies.find((c) => c.cinClean === decoded.raw);
    if (decoded.valid) {
      const lines = [
        `Decoded CIN \`${decoded.raw}\`:`,
        `• **Listing:** ${decoded.listingLabel} (\`${decoded.listingCode}\`)`,
        `• **NIC Activity Code:** \`${decoded.nicCode}\``,
        `• **RoC Office:** ${getRocOfficeLabel(decoded.rocStateCode)} (\`${decoded.rocStateCode}\`)`,
        `• **Incorporation Year:** ${decoded.incorporationYear}`,
        `• **Company Class:** ${decoded.companyClassLabel}`,
        `• **Sequence No.:** \`${decoded.registrationNumber}\``,
      ];
      if (exact) {
        lines.push(
          `\nRegistered entity: **${exact.name}** (${exact.state}, **${exact.status}**, Paid-up ${formatInrCompact(exact.paidUpCapitalInr)}).`
        );
      }
      return {
        reply: lines.join('\n'),
        companies: exact ? [exact] : [],
        suggestedAction: retrieval.suggestedAction,
      };
    }
  }

  // 4. Analytical / aggregation / ranking / extreme questions (when no specific company name failed)
  const isAnalyticsQuery =
    /\b(how many|count|total|sum|average|avg|breakdown|overview|summary|summarize|most|highest|largest|biggest|lowest|smallest|oldest|newest|latest|earliest|top\s+\d*|which state|which status)\b/i.test(
      lower
    );

  const refersToPrevious =
    previousContextCompanies.length > 0 &&
    !retrieval.cleanedQuery &&
    /\b(these|those|them|above|previous|among them|out of these)\b/i.test(lower);
  const activePool = refersToPrevious ? previousContextCompanies : allCompanies;

  if (isAnalyticsQuery && (!retrieval.cleanedQuery || retrieval.totalMatched > 0)) {
    const subset =
      retrieval.cleanedQuery ||
      retrieval.states.length > 0 ||
      retrieval.statuses.length > 0 ||
      retrieval.oldNameOnly ||
      retrieval.capitalMinInr !== null ||
      retrieval.capitalMaxInr !== null ||
      retrieval.yearMin !== null ||
      retrieval.yearMax !== null ||
      retrieval.exactYear !== null
        ? (() => {
            const res = searchCompanies(activePool, retrieval.cleanedQuery, {
              states: retrieval.states,
              statuses: retrieval.statuses,
              oldNameOnly: retrieval.oldNameOnly && !retrieval.cleanedQuery,
              sort: 'relevance',
            }).results.map((r) => r.company);
            return res.filter((c) => {
              if (retrieval.capitalMinInr !== null && c.paidUpCapitalInr < retrieval.capitalMinInr) return false;
              if (retrieval.capitalMaxInr !== null && c.paidUpCapitalInr > retrieval.capitalMaxInr) return false;
              if (retrieval.yearMin !== null && c.incorporatedYear < retrieval.yearMin) return false;
              if (retrieval.yearMax !== null && c.incorporatedYear > retrieval.yearMax) return false;
              if (retrieval.exactYear !== null && c.incorporatedYear !== retrieval.exactYear) return false;
              return true;
            });
          })()
        : activePool;

    if (subset.length > 0) {
      const stats = computeDatasetSummary(subset);
      const scopeLabel = [
        retrieval.statuses.length ? retrieval.statuses.join('/') : '',
        retrieval.states.length ? `in ${retrieval.states.join(', ')}` : '',
        retrieval.cleanedQuery ? `matching "${retrieval.cleanedQuery}"` : '',
      ]
        .filter(Boolean)
        .join(' ') || (refersToPrevious ? 'from the previous results' : 'across the full 600-company registry');

      // Which state has the most?
      if (/\bwhich state\b/i.test(lower) || /\bstate\s+(breakdown|distribution|wise|count)\b/i.test(lower)) {
        const topStates = stats.byState
          .slice(0, 5)
          .map(([st, count], idx) => `${idx + 1}. **${st}**: ${count} companies`)
          .join('\n');
        return {
          reply: `State breakdown (${stats.total} companies ${scopeLabel}):\n\n${topStates}`,
          companies: subset.slice(0, 3),
          suggestedAction: retrieval.suggestedAction,
        };
      }

      // Oldest / Newest
      if (/\b(oldest|earliest)\b/i.test(lower)) {
        const oldestList = [...subset]
          .sort((a, b) => a.incorporated.localeCompare(b.incorporated))
          .slice(0, extractTopN(prompt, 3));
        const bullets = oldestList
          .map(
            (c, i) =>
              `${i + 1}. **${c.name}** (\`${c.companyNumber}\`) — incorporated **${formatIncorporationDate(c.incorporated)}** in ${c.state} (${c.status}, ${formatInrCompact(c.paidUpCapitalInr)})`
          )
          .join('\n');
        return {
          reply: `Oldest ${oldestList.length === 1 ? 'company' : `${oldestList.length} companies`} ${scopeLabel}:\n\n${bullets}`,
          companies: oldestList,
          suggestedAction: retrieval.suggestedAction,
        };
      }

      if (/\b(newest|latest|recent|youngest)\b/i.test(lower)) {
        const newestList = [...subset]
          .sort((a, b) => b.incorporated.localeCompare(a.incorporated))
          .slice(0, extractTopN(prompt, 3));
        const bullets = newestList
          .map(
            (c, i) =>
              `${i + 1}. **${c.name}** (\`${c.companyNumber}\`) — incorporated **${formatIncorporationDate(c.incorporated)}** in ${c.state} (${c.status}, ${formatInrCompact(c.paidUpCapitalInr)})`
          )
          .join('\n');
        return {
          reply: `Most recently incorporated ${newestList.length === 1 ? 'company' : `${newestList.length} companies`} ${scopeLabel}:\n\n${bullets}`,
          companies: newestList,
          suggestedAction: retrieval.suggestedAction,
        };
      }

      // Highest / Lowest / Top N capital
      if (/\b(highest|largest|biggest|maximum|max|lowest|smallest|minimum|min|top\s+\d*)\b/i.test(lower)) {
        const isLowest = /\b(lowest|smallest|minimum|min)\b/i.test(lower);
        const ranked = [...subset]
          .sort((a, b) =>
            isLowest
              ? a.paidUpCapitalInr - b.paidUpCapitalInr
              : b.paidUpCapitalInr - a.paidUpCapitalInr
          )
          .slice(0, extractTopN(prompt, 5));
        const bullets = ranked
          .map(
            (c, i) =>
              `${i + 1}. **${c.name}** (\`${c.companyNumber}\`) — **${formatInrCompact(c.paidUpCapitalInr)}** (${formatInrExact(c.paidUpCapitalInr)}) · ${c.state} · ${c.status}`
          )
          .join('\n');
        return {
          reply: `${isLowest ? 'Lowest' : 'Highest'} paid-up capital ${scopeLabel} (top ${ranked.length} of ${stats.total}):\n\n${bullets}`,
          companies: ranked,
          suggestedAction: retrieval.suggestedAction,
        };
      }

      // Total / Average / How many / Summary
      const statusParts = ALL_STATUSES.map(
        (st) => `${st}: **${subset.filter((c) => c.status === st).length}**`
      ).join(' · ');
      return {
        reply: [
          `Registry summary ${scopeLabel}: **${stats.total}** companies (${stats.oldNameCount} with former names).`,
          `• **Status mix:** ${statusParts}`,
          `• **Paid-up capital:** Total **${formatInrCompact(stats.totalCapital)}** (${formatInrExact(stats.totalCapital)}), average **${formatInrCompact(Math.round(stats.avgCapital))}**`,
          `• **Top states:** ${stats.byState.slice(0, 4).map(([s, n]) => `${s} (${n})`).join(', ')}`,
        ].join('\n'),
        companies: subset.slice(0, 4),
        suggestedAction: retrieval.suggestedAction,
      };
    }
  }

  // 5. No matches found
  if (retrieval.totalMatched === 0) {
    const queryDisplay = retrieval.cleanedQuery || prompt.trim().slice(0, 70);
    return {
      reply: [
        `No entity in this 600-company dataset matches **"${queryDisplay}"**${
          retrieval.states.length ? ` in ${retrieval.states.join(', ')}` : ''
        }${retrieval.statuses.length ? ` with status ${retrieval.statuses.join(', ')}` : ''}.`,
        '',
        'Notice that this registry contains 600 synthetic Indian companies (such as *Chandika*, *Bluepeak*, *Quillon*, *Manthan*, *Vasundhra*). You can try:',
        '• Searching a root name or former name (*Everline Foods*, *Harbourly*)',
        '• Asking an analytical question (*"Which state has the most Active companies?"*)',
        '• Connecting a **Gemini 2.5 Flash** API key above for open-ended legal/compliance reasoning.',
      ].join('\n'),
      companies: [],
    };
  }

  // 6. Disambiguation / Comparison summary tailored to matched entities
  const preview = retrieval.matchedCompanies.slice(0, 5);
  if (retrieval.wantsCompare && preview.length >= 2) {
    const statesCovered = Array.from(new Set(preview.map((c) => c.state)));
    const statusesCovered = Array.from(new Set(preview.map((c) => c.status)));
    const lines = preview.map((c, i) => {
      const oldTag = c.oldName ? ` · Formerly *${c.oldName}*` : '';
      return `${i + 1}. \`${c.companyNumber}\` — **${c.state}** · **${c.status}** · Inc. ${formatIncorporationDate(c.incorporated)} · ${formatInrCompact(c.paidUpCapitalInr)}${oldTag}`;
    });
    return {
      reply: [
        `How to distinguish these **${retrieval.totalMatched}** matching entities (spanning ${statesCovered.join(', ')} · statuses: ${statusesCovered.join(', ')}):`,
        '',
        ...lines,
      ].join('\n'),
      companies: preview,
      suggestedAction: retrieval.suggestedAction,
    };
  }

  // 7. Focused entity match answer
  const itemsText = preview
    .map((c, i) => {
      const oldPart = c.oldName ? ` (formerly *${c.oldName}*)` : '';
      return `${i + 1}. **${c.name}**${oldPart} — \`${c.companyNumber}\` · ${c.state} · ${c.status} · Inc. ${formatIncorporationDate(c.incorporated)} · ${formatInrCompact(c.paidUpCapitalInr)}`;
    })
    .join('\n');

  const lead =
    retrieval.totalMatched === 1
      ? `Exact match for your query:`
      : `Matched **${retrieval.totalMatched}** ${
          retrieval.totalMatched === 1 ? 'entity' : 'entities'
        }${retrieval.states.length ? ` in ${retrieval.states.join(', ')}` : ''}${
          retrieval.statuses.length ? ` (${retrieval.statuses.join(', ')})` : ''
        } — showing top ${preview.length}:`;

  return {
    reply: `${lead}\n\n${itemsText}`,
    companies: preview,
    suggestedAction: retrieval.suggestedAction,
  };
}
