// Displays a single company card with CIN, status pill, former name, paid-up capital, and compare toggle.
import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  History,
  Layers,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  decodeCin,
  formatIncorporationDate,
  formatInrCompact,
  formatInrExact,
  getCompanyAgeLabel,
} from '../lib/formatters';
import type { RankedCompany } from '../lib/search/types';
import { getStatusTheme } from '../lib/statusTheme';
import { HighlightedText } from './HighlightedText';

interface CompanyCardProps {
  item: RankedCompany;
  isCompared: boolean;
  canAddCompare: boolean;
  showMatchMeta: boolean;
  onInspect: (item: RankedCompany) => void;
  onToggleCompare: (companyNumber: string) => void;
}

export function CompanyCard({
  item,
  isCompared,
  canAddCompare,
  showMatchMeta,
  onInspect,
  onToggleCompare,
}: CompanyCardProps) {
  const [copied, setCopied] = useState(false);
  const { company, match } = item;
  const theme = getStatusTheme(company.status);
  const decoded = decodeCin(company.companyNumber);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(company.companyNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const isFuzzyOrPhonetic = match.matchKind === 'fuzzy' || match.matchKind === 'phonetic';
  const matchedOld = match.matchedOn === 'old_name' || match.matchedOn === 'name_and_old';

  return (
    <article
      onClick={() => onInspect(item)}
      className={`group relative flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-2xl border bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] sm:p-5 ${
        isCompared
          ? 'border-blue-500 ring-2 ring-blue-500/20'
          : `border-slate-200/90 ${theme.borderHover}`
      }`}
    >
      <div>
        {/* Row 1: Status + Match provenance + Homonym notice */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.pillClasses}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${theme.dotClasses}`} />
              {company.status}
            </span>

            {showMatchMeta && matchedOld && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                <History className="h-3 w-3 shrink-0 text-amber-700" />
                Matched Old Name
              </span>
            )}

            {showMatchMeta && match.matchedOn === 'cin' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                CIN Match
              </span>
            )}

            {showMatchMeta && isFuzzyOrPhonetic && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-900"
                title={match.correctionHint}
              >
                <Sparkles className="h-3 w-3 shrink-0 text-sky-600" />
                Spelling / Phonetic
              </span>
            )}
          </div>

          {company.homonymCount > 1 && (
            <span
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600"
              title={`${company.homonymCount} entities in this directory share this exact registered name`}
            >
              <Layers className="h-3 w-3 shrink-0 text-slate-400" />
              1 of {company.homonymCount} same-name
            </span>
          )}
        </div>

        {/* Row 2: Company Name */}
        <div className="mt-3 flex items-start justify-between gap-2">
          <h3 className="min-w-0 font-display text-base font-bold leading-snug text-slate-950 group-hover:text-blue-900 sm:text-[17px]">
            <HighlightedText text={company.name} spans={match.nameSpans} />
          </h3>
        </div>

        {/* Row 3: Former Name if present */}
        {company.oldName && (
          <div
            className={`mt-2 flex items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
              showMatchMeta && matchedOld
                ? 'border-amber-300/90 bg-amber-50/90 text-amber-950'
                : 'border-slate-200/80 bg-slate-50/80 text-slate-600'
            }`}
          >
            <History className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <p className="min-w-0 break-words">
              <span className="font-semibold text-slate-700">Formerly:</span>{' '}
              <HighlightedText
                text={company.oldName}
                spans={match.oldNameSpans}
                highlightClassName="rounded-[3px] bg-amber-200/90 px-0.5 text-amber-950 font-semibold"
              />
            </p>
          </div>
        )}

        {/* Row 4: CIN + Copy + Class */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              CIN
            </span>
            <code className="tabular-numerals truncate font-mono text-xs font-semibold tracking-wide text-slate-800">
              <HighlightedText
                text={company.companyNumber}
                spans={match.cinSpans}
                highlightClassName="rounded bg-blue-200/80 px-0.5 text-blue-950"
              />
            </code>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {decoded.valid && (
              <span className="hidden rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-500 ring-1 ring-slate-200 sm:inline">
                {decoded.companyClassCode} · {decoded.listingLabel}
              </span>
            )}
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy CIN ${company.companyNumber}`}
              className="inline-flex min-h-[28px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Disambiguation Metrics + Footer Actions */}
      <div className="mt-3.5 space-y-3">
        <dl className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              RoC State
            </dt>
            <dd className="mt-0.5 truncate text-xs font-semibold text-slate-800">
              {company.state}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Incorporated
            </dt>
            <dd className="tabular-numerals mt-0.5 truncate font-mono text-xs font-semibold text-slate-800">
              {formatIncorporationDate(company.incorporated)}
            </dd>
            <dd className="text-[10px] font-medium text-slate-400">
              {getCompanyAgeLabel(company.incorporated)}
            </dd>
          </div>

          <div className="min-w-0 text-right">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Paid-Up Capital
            </dt>
            <dd
              className="tabular-numerals mt-0.5 truncate font-mono text-xs font-bold text-slate-900"
              title={formatInrExact(company.paidUpCapitalInr)}
            >
              {formatInrCompact(company.paidUpCapitalInr)}
            </dd>
            <dd className="tabular-numerals truncate font-mono text-[10px] text-slate-400">
              {formatInrExact(company.paidUpCapitalInr)}
            </dd>
          </div>
        </dl>

        {showMatchMeta && match.correctionHint && (
          <p className="truncate rounded-lg bg-blue-50/75 px-2.5 py-1 text-[11px] font-medium text-blue-800">
            {match.correctionHint}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(company.companyNumber);
            }}
            disabled={!isCompared && !canAddCompare}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              isCompared
                ? 'border-blue-600 bg-blue-600 text-white'
                : canAddCompare
                  ? 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                  : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>{isCompared ? 'Pinned' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(item);
            }}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
          >
            <span>Inspect Dossier</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
