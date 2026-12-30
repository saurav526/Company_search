// Main application shell that wires search, filters, URL state, pagination, CSV export, compare dock, and AI chat together.
import { useEffect, useMemo, useState } from 'react';
import { Bot, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AiChatDrawer } from './components/AiChatDrawer';
import { CompanyCard } from './components/CompanyCard';
import { CompanyDetailDrawer } from './components/CompanyDetailDrawer';
import { CompanyTable } from './components/CompanyTable';
import { CompareDock } from './components/CompareDock';
import { EmptyResultsState } from './components/EmptyResultsState';
import { FilterBar, type ViewMode } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroStage } from './components/HeroStage';
import { QueryFeedbackBar } from './components/QueryFeedbackBar';
import {
  ALL_COMPANIES,
  ALL_STATES,
  COMPANIES_WITH_OLD_NAME,
  TOTAL_COMPANIES,
} from './data/loadCompanies';
import type { SuggestedFilterAction } from './lib/ai/registryAssistant';
import { companiesToCsv } from './lib/formatters';
import { searchCompanies } from './lib/search/engine';
import type { CompanyRecord, CompanyStatus, RankedCompany, SearchFilters, SortOption } from './lib/search/types';
import { ALL_STATUSES } from './lib/statusTheme';

const PAGE_SIZE = 24;

function readInitialStateFromUrl(): { query: string; filters: SearchFilters } {
  if (typeof window === 'undefined') {
    return {
      query: '',
      filters: { states: [], statuses: [], oldNameOnly: false, sort: 'relevance' },
    };
  }
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q') ?? '';
  const stateParam = params.get('state');
  const statusParam = params.get('status');
  const oldParam = params.get('old') === '1';
  const sortParam = (params.get('sort') as SortOption) || 'relevance';

  const states = stateParam
    ? stateParam.split(',').filter((s) => ALL_STATES.includes(s))
    : [];
  const statuses = statusParam
    ? (statusParam.split(',').filter((s) => (ALL_STATUSES as string[]).includes(s)) as CompanyStatus[])
    : [];

  return {
    query,
    filters: { states, statuses, oldNameOnly: oldParam, sort: sortParam },
  };
}

export function App() {
  const initial = useMemo(() => readInitialStateFromUrl(), []);

  const [query, setQuery] = useState(initial.query);
  const [filters, setFilters] = useState<SearchFilters>(initial.filters);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [page, setPage] = useState(1);
  const [inspectedItem, setInspectedItem] = useState<RankedCompany | null>(null);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string | null>(null);

  // Sync URL query parameters cleanly for shareable searches
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim().slice(0, 200));
    if (filters.states.length > 0) params.set('state', filters.states.join(','));
    if (filters.statuses.length > 0) params.set('status', filters.statuses.join(','));
    if (filters.oldNameOnly) params.set('old', '1');
    if (filters.sort !== 'relevance') params.set('sort', filters.sort);

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [query, filters]);

  const response = useMemo(
    () => searchCompanies(ALL_COMPANIES, query, filters),
    [query, filters]
  );

  // Reset pagination whenever search or filters change
  useEffect(() => {
    setPage(1);
  }, [query, filters]);

  const totalPages = Math.max(1, Math.ceil(response.results.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const visibleResults = response.results.slice(pageStart, pageStart + PAGE_SIZE);

  // Featured entity for the 3D Hero Spotlight: #1 live match when searching, or a rich record with old_name
  const defaultSpotlight = useMemo<RankedCompany>(() => {
    const sample =
      ALL_COMPANIES.find((c) => c.companyNumber === 'U16488TG1997PTC100685') ?? ALL_COMPANIES[0];
    return {
      company: sample,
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
    };
  }, []);

  const spotlightItem =
    response.results.length > 0 && !response.queryInfo.isEmpty
      ? response.results[0]
      : response.results.find((r) => r.company.oldName) ?? response.results[0] ?? defaultSpotlight;

  const isFiltered =
    !response.queryInfo.isEmpty ||
    filters.states.length > 0 ||
    filters.statuses.length > 0 ||
    filters.oldNameOnly;

  const pinnedCompanies = useMemo(
    () =>
      compareList
        .map((cin) => ALL_COMPANIES.find((c) => c.companyNumber === cin))
        .filter((c): c is CompanyRecord => Boolean(c)),
    [compareList]
  );

  const handleToggleCompare = (companyNumber: string) => {
    setCompareList((prev) => {
      if (prev.includes(companyNumber)) {
        return prev.filter((id) => id !== companyNumber);
      }
      if (prev.length >= 3) return prev;
      return [...prev, companyNumber];
    });
  };

  const handleSelectSibling = (sib: CompanyRecord) => {
    const found = response.results.find((r) => r.company.companyNumber === sib.companyNumber);
    if (found) {
      setInspectedItem(found);
      return;
    }
    setInspectedItem({
      company: sib,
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
    });
  };

  const handleExportFiltered = () => {
    const csv = companiesToCsv(response.results.map((r) => r.company));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `filesure-companies-${response.results.length}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetFiltersOnly = () =>
    setFilters({ states: [], statuses: [], oldNameOnly: false, sort: filters.sort });

  const resetEverything = () => {
    setQuery('');
    setFilters({ states: [], statuses: [], oldNameOnly: false, sort: 'relevance' });
  };

  const handleApplyAiAction = (action: SuggestedFilterAction) => {
    setQuery(action.query);
    setFilters(action.filters);
    if (action.compareCins && action.compareCins.length >= 2) {
      setCompareList(action.compareCins.slice(0, 3));
      setCompareModalOpen(true);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Header
        totalCompanies={TOTAL_COMPANIES}
        filteredCount={response.results.length}
        isFiltered={isFiltered}
        compareCount={pinnedCompanies.length}
        onExportFiltered={handleExportFiltered}
        onOpenCompare={() => setCompareModalOpen(true)}
        onOpenAiChat={() => setAiChatOpen(true)}
      />

      <HeroStage
        query={query}
        onQueryChange={setQuery}
        totalCompanies={TOTAL_COMPANIES}
        oldNameTotal={COMPANIES_WITH_OLD_NAME}
        statesCount={ALL_STATES.length}
        spotlightItem={spotlightItem}
        isLiveMatch={!response.queryInfo.isEmpty && response.results.length > 0}
        onInspectSpotlight={setInspectedItem}
        onOpenAiChat={() => setAiChatOpen(true)}
      />

      <FilterBar
        filters={filters}
        onFiltersChange={setFilters}
        allStates={ALL_STATES}
        statusCounts={response.statusCounts}
        stateCounts={response.stateCounts}
        isEmptyQuery={response.queryInfo.isEmpty}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onResetAll={resetFiltersOnly}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Active State/Filter Chips & Result Summary Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="tabular-numerals text-sm font-semibold text-slate-800">
              {response.results.length === 0 ? (
                '0 matching entities'
              ) : (
                <>
                  Showing{' '}
                  <span className="font-mono">
                    {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, response.results.length)}
                  </span>{' '}
                  of{' '}
                  <span className="font-mono text-blue-800">{response.results.length}</span>{' '}
                  {response.results.length === 1 ? 'entity' : 'entities'}
                </>
              )}
            </p>

            {filters.states.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() =>
                  setFilters({
                    ...filters,
                    states: filters.states.filter((s) => s !== st),
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800 hover:bg-blue-100"
              >
                <span>{st}</span>
                <X className="h-3 w-3" />
              </button>
            ))}

            {filters.statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() =>
                  setFilters({
                    ...filters,
                    statuses: filters.statuses.filter((s) => s !== st),
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 hover:bg-slate-200"
              >
                <span>{st}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <span className="tabular-numerals font-mono text-xs text-slate-500">
              Page {safePage} of {totalPages}
            </span>
          )}
        </div>

        <div className="mb-5">
          <QueryFeedbackBar
            queryInfo={response.queryInfo}
            resultCount={response.results.length}
            oldNameMatchCount={response.oldNameMatchCount}
            hasHomonymsInResults={response.hasHomonymsInResults}
            partialMatchWarning={response.partialMatchWarning}
            onUseExtractedCin={(cin) => setQuery(cin)}
            onTrimQuery={(trimmed) => setQuery(trimmed)}
            onApplyStateIntent={(st) => {
              setQuery('');
              setFilters({ ...filters, states: [st] });
            }}
            onApplyStatusIntent={(status) => {
              setQuery('');
              setFilters({ ...filters, statuses: [status] });
            }}
          />
        </div>

        {response.results.length === 0 ? (
          <EmptyResultsState
            queryInfo={response.queryInfo}
            filters={filters}
            filterRelaxations={response.filterRelaxations}
            suggestions={response.suggestions}
            onSelectQuery={(q) => setQuery(q)}
            onClearStates={() => setFilters({ ...filters, states: [] })}
            onClearStatuses={() => setFilters({ ...filters, statuses: [] })}
            onClearOldOnly={() => setFilters({ ...filters, oldNameOnly: false })}
            onResetAllFilters={resetFiltersOnly}
            onResetEverything={resetEverything}
            onAskAi={(prompt) => {
              setAiInitialPrompt(prompt);
              setAiChatOpen(true);
            }}
          />
        ) : viewMode === 'table' ? (
          <CompanyTable
            items={visibleResults}
            compareList={compareList}
            showMatchMeta={!response.queryInfo.isEmpty}
            onInspect={setInspectedItem}
            onToggleCompare={handleToggleCompare}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleResults.map((item) => (
              <CompanyCard
                key={item.company.companyNumber}
                item={item}
                isCompared={compareList.includes(item.company.companyNumber)}
                canAddCompare={compareList.length < 3}
                showMatchMeta={!response.queryInfo.isEmpty}
                onInspect={setInspectedItem}
                onToggleCompare={handleToggleCompare}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Results pagination"
            className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5"
          >
            <p className="tabular-numerals text-xs text-slate-500">
              Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, response.results.length)}{' '}
              of {response.results.length} records
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 320, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <span className="tabular-numerals rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-800">
                {safePage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 320, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </nav>
        )}
      </main>

      <Footer totalCompanies={TOTAL_COMPANIES} />

      <CompanyDetailDrawer
        item={inspectedItem}
        allCompanies={ALL_COMPANIES}
        compareList={compareList}
        onClose={() => setInspectedItem(null)}
        onSelectSibling={handleSelectSibling}
        onToggleCompare={handleToggleCompare}
      />

      <CompareDock
        pinnedCompanies={pinnedCompanies}
        modalOpen={compareModalOpen}
        onOpenModal={() => setCompareModalOpen(true)}
        onCloseModal={() => setCompareModalOpen(false)}
        onRemove={(cin) => setCompareList((prev) => prev.filter((id) => id !== cin))}
        onClearAll={() => {
          setCompareList([]);
          setCompareModalOpen(false);
        }}
      />

      {/* Floating AI Chat trigger when drawer and CompareDock are closed */}
      {!aiChatOpen && pinnedCompanies.length === 0 && (
        <button
          type="button"
          onClick={() => setAiChatOpen(true)}
          className="fixed bottom-4 right-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#0e1b33] px-4 py-2.5 text-xs font-semibold text-white shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-[#172b4f]"
          aria-label="Open FileSure AI Registry Chat"
        >
          <Bot className="h-4 w-4 text-sky-300" />
          <span>Ask Gemini AI</span>
        </button>
      )}

      <AiChatDrawer
        open={aiChatOpen}
        initialPrompt={aiInitialPrompt}
        allCompanies={ALL_COMPANIES}
        allStates={ALL_STATES}
        activeQuery={query}
        activeFilters={filters}
        onClose={() => setAiChatOpen(false)}
        onClearInitialPrompt={() => setAiInitialPrompt(null)}
        onInspectCompany={handleSelectSibling}
        onApplyAction={handleApplyAiAction}
      />
    </div>
  );
}

export default App;
