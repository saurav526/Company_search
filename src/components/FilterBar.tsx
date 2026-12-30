// Toolbar with status tabs, multi-state filter dropdown, old-name toggle, sort selector, and card/table switcher.
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  History,
  LayoutGrid,
  MapPin,
  RotateCcw,
  TableProperties,
} from 'lucide-react';
import type { CompanyStatus, SearchFilters, SortOption } from '../lib/search/types';
import { ALL_STATUSES } from '../lib/statusTheme';

export type ViewMode = 'cards' | 'table';

interface FilterBarProps {
  filters: SearchFilters;
  onFiltersChange: (next: SearchFilters) => void;
  allStates: string[];
  statusCounts: Record<CompanyStatus | 'All', number>;
  stateCounts: Record<string, number>;
  isEmptyQuery: boolean;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onResetAll: () => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  relevance: 'Best Match',
  name_asc: 'Name (A–Z)',
  incorporated_desc: 'Newest Incorporated',
  incorporated_asc: 'Oldest Incorporated',
  capital_desc: 'Highest Paid-up Capital',
};

export function FilterBar({
  filters,
  onFiltersChange,
  allStates,
  statusCounts,
  stateCounts,
  isEmptyQuery,
  viewMode,
  onViewModeChange,
  onResetAll,
}: FilterBarProps) {
  const [stateMenuOpen, setStateMenuOpen] = useState(false);
  const stateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (stateRef.current && !stateRef.current.contains(e.target as Node)) {
        setStateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeStatus: CompanyStatus | 'All' =
    filters.statuses.length === 1 ? filters.statuses[0] : 'All';

  const setStatusTab = (status: CompanyStatus | 'All') => {
    onFiltersChange({
      ...filters,
      statuses: status === 'All' ? [] : [status],
    });
  };

  const toggleState = (stateName: string) => {
    const exists = filters.states.includes(stateName);
    const nextStates = exists
      ? filters.states.filter((s) => s !== stateName)
      : [...filters.states, stateName];
    onFiltersChange({ ...filters, states: nextStates });
  };

  const hasActiveFilters =
    filters.states.length > 0 || filters.statuses.length > 0 || filters.oldNameOnly;

  const stateButtonLabel =
    filters.states.length === 0
      ? 'All 10 States'
      : filters.states.length === 1
        ? filters.states[0]
        : `${filters.states.length} States Selected`;

  return (
    <div className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6">
        {/* Top Row: Status Segmented Tabs + View Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter by company status"
            className="-mx-1 flex max-w-full items-center gap-1 overflow-x-auto px-1 pb-1 sm:pb-0"
          >
            {(['All', ...ALL_STATUSES] as const).map((statusKey) => {
              const selected = activeStatus === statusKey;
              const count = statusCounts[statusKey] ?? 0;

              return (
                <button
                  key={statusKey}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setStatusTab(statusKey)}
                  className={`relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selected
                      ? 'text-slate-950'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="status-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-slate-200 bg-slate-100/95 shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{statusKey}</span>
                  <span
                    className={`tabular-numerals relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      selected
                        ? 'bg-[#0e1b33] text-white'
                        : 'bg-slate-200/75 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: State Picker, Former Name Toggle, Sort, View Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            {/* State Dropdown */}
            <div ref={stateRef} className="relative">
              <button
                type="button"
                onClick={() => setStateMenuOpen((v) => !v)}
                aria-expanded={stateMenuOpen}
                aria-haspopup="listbox"
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filters.states.length > 0
                    ? 'border-blue-300 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>{stateButtonLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${stateMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {stateMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Filter by state"
                  className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:left-auto sm:right-0"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-2 pt-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Jurisdiction / RoC State
                    </span>
                    {filters.states.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onFiltersChange({ ...filters, states: [] })}
                        className="text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Clear states
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 max-h-64 space-y-0.5 overflow-y-auto">
                    {allStates.map((st) => {
                      const checked = filters.states.includes(st);
                      const count = stateCounts[st] ?? 0;
                      return (
                        <button
                          key={st}
                          type="button"
                          role="option"
                          aria-selected={checked}
                          onClick={() => toggleState(st)}
                          className={`flex min-h-[38px] w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                            checked
                              ? 'bg-blue-50 text-blue-950 font-semibold'
                              : count === 0
                                ? 'text-slate-400 hover:bg-slate-50'
                                : 'text-slate-700 hover:bg-slate-100/80'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border ${
                                checked
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                            <span>{st}</span>
                          </span>
                          <span className="tabular-numerals font-mono text-[11px] text-slate-500">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Name Changes Only Filter */}
            <button
              type="button"
              onClick={() =>
                onFiltersChange({ ...filters, oldNameOnly: !filters.oldNameOnly })
              }
              aria-pressed={filters.oldNameOnly}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                filters.oldNameOnly
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
              title="Filter only companies that have a former registered name"
            >
              <History className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>Has Old Name</span>
            </button>

            {/* Sort Select */}
            <div className="relative inline-flex items-center">
              <ArrowUpDown
                aria-hidden="true"
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
              />
              <select
                aria-label="Sort companies"
                value={isEmptyQuery && filters.sort === 'relevance' ? 'name_asc' : filters.sort}
                onChange={(e) =>
                  onFiltersChange({ ...filters, sort: e.target.value as SortOption })
                }
                className="min-h-[40px] appearance-none rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-8 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 focus:border-blue-500 focus:outline-none"
              >
                {Object.entries(SORT_LABELS).map(([value, label]) => {
                  if (value === 'relevance' && isEmptyQuery) return null;
                  return (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  );
                })}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-400"
              />
            </div>

            {/* View Toggle */}
            <div
              role="group"
              aria-label="Results display mode"
              className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('table')}
                aria-pressed={viewMode === 'table'}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <TableProperties className="h-3.5 w-3.5" />
                <span>Ledger</span>
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
