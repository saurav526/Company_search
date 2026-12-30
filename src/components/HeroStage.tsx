// Hero search banner featuring the main search input, `/` keyboard shortcut, quick test chips, and 3D spotlight preview.
import { useEffect, useRef } from 'react';
import { Bot, Search, Sparkles, X } from 'lucide-react';
import type { RankedCompany } from '../lib/search/types';
import { SpatialDossierCard } from './SpatialDossierCard';

interface QuickExample {
  label: string;
  query: string;
  tag: string;
}

const QUICK_EXAMPLES: QuickExample[] = [
  { label: 'Vasundhara Chemicals', query: 'Vasundhara Chemicals', tag: 'Typo' },
  { label: 'Everline Foods', query: 'Everline Foods', tag: 'Old Name' },
  { label: 'Manthan Logistics', query: 'Manthan Logistics', tag: '5 Homonyms' },
  { label: 'U63241UP2023PTC100000', query: 'U63241UP2023PTC100000', tag: 'CIN' },
];

interface HeroStageProps {
  query: string;
  onQueryChange: (next: string) => void;
  totalCompanies: number;
  oldNameTotal: number;
  statesCount: number;
  spotlightItem: RankedCompany;
  isLiveMatch: boolean;
  onInspectSpotlight: (item: RankedCompany) => void;
  onOpenAiChat: () => void;
}

export function HeroStage({
  query,
  onQueryChange,
  totalCompanies,
  oldNameTotal,
  statesCount,
  spotlightItem,
  isLiveMatch,
  onInspectSpotlight,
  onOpenAiChat,
}: HeroStageProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section className="studio-hero-stage studio-grain overflow-hidden border-b border-slate-900/15 text-white">
      {/* Two calibrated directional studio spot glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
        {/* Left 7 columns: Headline + Search Console + Instant Chips */}
        <div className="min-w-0 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="tabular-numerals">
              {totalCompanies} Companies · {oldNameTotal} Former Names · {statesCount} States
            </span>
          </div>

          <h1 className="font-display-hero mt-4 font-extrabold">
            <span className="hero-gradient-text">
              Find the right registered company,
            </span>{' '}
            <span className="text-white/95">even when the spelling is off.</span>
          </h1>

          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-slate-300 sm:text-base">
            Search across registered names, former names, and 21-character CINs — built to catch
            abbreviations, phonetic variants, and duplicate entities at a glance.
          </p>

          {/* Primary Search Input */}
          <div className="mt-5">
            <label htmlFor="company-search-input" className="sr-only">
              Search companies by name, old name, or company number (CIN)
            </label>
            <div className="group relative flex items-center rounded-2xl border border-white/20 bg-white p-1.5 shadow-[0_18px_45px_rgba(2,8,23,0.42)] ring-1 ring-inset ring-white/25 transition-all focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-400/50">
              <Search
                aria-hidden="true"
                className="ml-3 h-5 w-5 shrink-0 text-slate-400 transition-colors group-focus-within:text-blue-600"
              />
              <input
                ref={inputRef}
                id="company-search-input"
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                maxLength={2000}
                autoComplete="off"
                spellCheck={false}
                placeholder="Company name, former name, or CIN (e.g. Vasundhara, 100137)..."
                className="min-h-[46px] w-full min-w-0 bg-transparent px-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="mr-1 inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900"
                >
                  <X className="h-4 w-4 sm:mr-1" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              ) : (
                <kbd className="mr-2 hidden shrink-0 rounded-md border border-slate-200 bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-500 sm:inline-block">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Clickable zero-instruction try-it chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Sparkles className="h-3 w-3 text-sky-400" />
              Try:
            </span>
            {QUICK_EXAMPLES.map((ex) => {
              const isActive = query.trim().toLowerCase() === ex.query.toLowerCase();
              return (
                <button
                  key={ex.query}
                  type="button"
                  onClick={() => onQueryChange(ex.query)}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    isActive
                      ? 'border-sky-400 bg-sky-400/20 text-white'
                      : 'border-white/15 bg-white/[0.07] text-slate-200 hover:border-white/30 hover:bg-white/[0.13]'
                  }`}
                >
                  <span className="max-w-[165px] truncate sm:max-w-none">{ex.label}</span>
                  <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-200">
                    {ex.tag}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenAiChat}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/30"
            >
              <Bot className="h-3.5 w-3.5 text-sky-300" />
              <span>Ask Gemini AI</span>
            </button>
          </div>
        </div>

        {/* Right 5 columns: Cursor-tracked 3D Spatial Registry Spotlight */}
        <div className="min-w-0 lg:col-span-5">
          <SpatialDossierCard
            featured={spotlightItem}
            isLiveMatch={isLiveMatch}
            onInspect={onInspectSpotlight}
          />
        </div>
      </div>
    </section>
  );
}
