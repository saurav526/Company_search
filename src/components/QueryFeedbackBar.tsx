// Contextual banner that handles long pasted text, detected state/status intent, old-name hits, and homonym warnings.
import { AlertTriangle, CheckCircle2, Filter, History, Layers, Scissors } from 'lucide-react';
import type { CompanyStatus, QueryAnalysis } from '../lib/search/types';

interface QueryFeedbackBarProps {
  queryInfo: QueryAnalysis;
  resultCount: number;
  oldNameMatchCount: number;
  hasHomonymsInResults: boolean;
  partialMatchWarning: string | null;
  onUseExtractedCin: (cin: string) => void;
  onTrimQuery: (trimmed: string) => void;
  onApplyStateIntent: (state: string) => void;
  onApplyStatusIntent: (status: CompanyStatus) => void;
}

export function QueryFeedbackBar({
  queryInfo,
  resultCount,
  oldNameMatchCount,
  hasHomonymsInResults,
  partialMatchWarning,
  onUseExtractedCin,
  onTrimQuery,
  onApplyStateIntent,
  onApplyStatusIntent,
}: QueryFeedbackBarProps) {
  const showAnything =
    queryInfo.isVeryLong ||
    queryInfo.detectedStateIntent ||
    queryInfo.detectedStatusIntent ||
    partialMatchWarning ||
    (!queryInfo.isEmpty && (oldNameMatchCount > 0 || hasHomonymsInResults));

  if (!showAnything) return null;

  return (
    <div className="space-y-2">
      {/* Very long pasted input recovery */}
      {queryInfo.isVeryLong && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/90 px-4 py-2.5 text-xs text-blue-950">
          <div className="flex min-w-0 items-center gap-2">
            <Scissors className="h-4 w-4 shrink-0 text-blue-600" />
            <p className="min-w-0 break-words">
              {queryInfo.extractedCin ? (
                <>
                  Detected CIN{' '}
                  <code className="font-mono font-semibold text-blue-900">
                    {queryInfo.extractedCin}
                  </code>{' '}
                  inside your {queryInfo.originalLength}-character input.
                </>
              ) : (
                <>
                  Input is {queryInfo.originalLength} characters — focused on key terms:{' '}
                  <span className="font-semibold">
                    “{queryInfo.effectiveQuery.slice(0, 64)}
                    {queryInfo.effectiveQuery.length > 64 ? '…' : ''}”
                  </span>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              queryInfo.extractedCin
                ? onUseExtractedCin(queryInfo.extractedCin)
                : onTrimQuery(queryInfo.effectiveQuery)
            }
            className="inline-flex min-h-[32px] shrink-0 items-center rounded-lg bg-blue-700 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-800"
          >
            {queryInfo.extractedCin ? 'Simplify to CIN' : 'Use shortened terms'}
          </button>
        </div>
      )}

      {/* Intent nudge if user searched a State or Status name directly */}
      {queryInfo.detectedStateIntent && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-800">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-blue-600" />
            <span>
              Looking for all companies registered in{' '}
              <strong>{queryInfo.detectedStateIntent}</strong>?
            </span>
          </div>
          <button
            type="button"
            onClick={() => onApplyStateIntent(queryInfo.detectedStateIntent!)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#0e1b33] px-3 py-1 text-xs font-semibold text-white hover:bg-[#172b4f]"
          >
            Filter by {queryInfo.detectedStateIntent}
          </button>
        </div>
      )}

      {queryInfo.detectedStatusIntent && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-800">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 shrink-0 text-blue-600" />
            <span>
              Looking for all companies with status{' '}
              <strong>{queryInfo.detectedStatusIntent}</strong>?
            </span>
          </div>
          <button
            type="button"
            onClick={() => onApplyStatusIntent(queryInfo.detectedStatusIntent!)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#0e1b33] px-3 py-1 text-xs font-semibold text-white hover:bg-[#172b4f]"
          >
            Filter {queryInfo.detectedStatusIntent}
          </button>
        </div>
      )}

      {partialMatchWarning && resultCount > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="min-w-0 break-words">{partialMatchWarning}</p>
        </div>
      )}

      {/* Helpful contextual pills when results are present */}
      {!queryInfo.isEmpty && resultCount > 0 && (oldNameMatchCount > 0 || hasHomonymsInResults) && (
        <div className="flex flex-wrap items-center gap-2">
          {oldNameMatchCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
              <History className="h-3.5 w-3.5 text-amber-700" />
              <span className="tabular-numerals">
                {oldNameMatchCount} {oldNameMatchCount === 1 ? 'entity' : 'entities'} matched via former registered name
              </span>
            </span>
          )}
          {hasHomonymsInResults && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/90 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-900">
              <Layers className="h-3.5 w-3.5 text-blue-700" />
              <span>
                Multiple companies share the same name — verify CIN, state, capital &amp; incorporation date
              </span>
            </span>
          )}
        </div>
      )}

      {!queryInfo.isEmpty && resultCount === 1 && !partialMatchWarning && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          <span>Unique match identified — click card for decoded CIN anatomy &amp; audit details</span>
        </div>
      )}
    </div>
  );
}
