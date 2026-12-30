// Friendly zero-match panel that explains active filter conflicts and offers one-click recovery suggestions.
import { ArrowRight, Bot, FilterX, HelpCircle, RotateCcw, SearchX } from 'lucide-react';
import type {
  FilterRelaxationCounts,
  QueryAnalysis,
  QuerySuggestion,
  SearchFilters,
} from '../lib/search/types';

interface EmptyResultsStateProps {
  queryInfo: QueryAnalysis;
  filters: SearchFilters;
  filterRelaxations: FilterRelaxationCounts;
  suggestions: QuerySuggestion[];
  onSelectQuery: (q: string) => void;
  onClearStates: () => void;
  onClearStatuses: () => void;
  onClearOldOnly: () => void;
  onResetAllFilters: () => void;
  onResetEverything: () => void;
  onAskAi: (prompt: string) => void;
}

export function EmptyResultsState({
  queryInfo,
  filters,
  filterRelaxations,
  suggestions,
  onSelectQuery,
  onClearStates,
  onClearStatuses,
  onClearOldOnly,
  onResetAllFilters,
  onResetEverything,
  onAskAi,
}: EmptyResultsStateProps) {
  const hasFilters =
    filters.states.length > 0 || filters.statuses.length > 0 || filters.oldNameOnly;
  const blockedByFilters = !queryInfo.isEmpty && filterRelaxations.clearAllCount > 0 && hasFilters;

  const displayQuery =
    queryInfo.trimmed.length > 72
      ? `${queryInfo.trimmed.slice(0, 72)}…`
      : queryInfo.trimmed;

  return (
    <section
      aria-live="polite"
      className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
        {blockedByFilters ? (
          <FilterX className="h-6 w-6 text-amber-600" />
        ) : (
          <SearchX className="h-6 w-6 text-slate-500" />
        )}
      </div>

      {blockedByFilters ? (
        <>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-950">
            No matching companies inside the selected filters
          </h2>
          <p className="mx-auto mt-2 max-w-lg break-words text-sm text-slate-600">
            Your search for <span className="font-semibold text-slate-900">“{displayQuery}”</span>{' '}
            matched{' '}
            <strong className="tabular-numerals text-slate-900">
              {filterRelaxations.clearAllCount}{' '}
              {filterRelaxations.clearAllCount === 1 ? 'company' : 'companies'}
            </strong>{' '}
            overall, but none match your active filters.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {filterRelaxations.clearStateCount !== null &&
              filterRelaxations.clearStateCount > 0 && (
                <button
                  type="button"
                  onClick={onClearStates}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0e1b33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4f]"
                >
                  <span>
                    Clear State filter (show {filterRelaxations.clearStateCount})
                  </span>
                </button>
              )}

            {filterRelaxations.clearStatusCount !== null &&
              filterRelaxations.clearStatusCount > 0 && (
                <button
                  type="button"
                  onClick={onClearStatuses}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <span>
                    Clear Status filter (show {filterRelaxations.clearStatusCount})
                  </span>
                </button>
              )}

            {filterRelaxations.clearOldOnlyCount !== null &&
              filterRelaxations.clearOldOnlyCount > 0 && (
                <button
                  type="button"
                  onClick={onClearOldOnly}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <span>
                    Include companies without old name ({filterRelaxations.clearOldOnlyCount})
                  </span>
                </button>
              )}

            <button
              type="button"
              onClick={onResetAllFilters}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset all filters ({filterRelaxations.clearAllCount})</span>
            </button>
          </div>
        </>
      ) : (
        <>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-950">
            No company matches{' '}
            {displayQuery ? (
              <span className="break-words text-blue-800">“{displayQuery}”</span>
            ) : (
              'these filters'
            )}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
            This index covers 600 synthetic MCA-format companies.{' '}
            {queryInfo.looksLikeCin
              ? 'CIN numbers in this directory follow the 21-character pattern U/L + 5-digit NIC + 2-letter State + Year + PTC/PLC + 6-digit registration code (100000–182063).'
              : 'Try searching by brand stem, former registered name, 6-digit registration tail, or full CIN.'}
          </p>

          {/* Actionable next steps */}
          <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 text-left">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <HelpCircle className="h-3.5 w-3.5 text-blue-600" />
              <span>What to try next</span>
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
              <li>
                • Enter only the distinctive root word (e.g. <code className="font-mono font-semibold text-slate-800">Chandika</code>,{' '}
                <code className="font-mono font-semibold text-slate-800">Quillon</code>, or{' '}
                <code className="font-mono font-semibold text-slate-800">Bluepeak</code>).
              </li>
              <li>
                • Search a company&apos;s previous name if it was renamed (90 entities carry former names).
              </li>
              <li>
                • Search by 6-digit tail (e.g. <code className="font-mono font-semibold text-slate-800">100137</code>) or clear filters to browse all 600 entities.
              </li>
            </ul>
          </div>

          {suggestions.length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Suggested searches
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button
                    key={s.query}
                    type="button"
                    onClick={() => onSelectQuery(s.query)}
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {s.label}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{s.reason}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onResetEverything}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0e1b33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4f]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Browse all 600 companies</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  displayQuery
                    ? `Help me find companies similar to "${displayQuery}"`
                    : 'Help me find a company in this registry'
                )
              }
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-100"
            >
              <Bot className="h-3.5 w-3.5 text-blue-700" />
              <span>Ask AI Copilot</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
