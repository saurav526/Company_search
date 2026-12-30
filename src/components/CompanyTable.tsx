// Renders company search results in a compact table layout for desktop side-by-side scanning.
import { useState } from 'react';
import { Check, Copy, History, Scale } from 'lucide-react';
import {
  formatIncorporationDate,
  formatInrCompact,
  formatInrExact,
} from '../lib/formatters';
import type { RankedCompany } from '../lib/search/types';
import { getStatusTheme } from '../lib/statusTheme';
import { HighlightedText } from './HighlightedText';

interface CompanyTableProps {
  items: RankedCompany[];
  compareList: string[];
  showMatchMeta: boolean;
  onInspect: (item: RankedCompany) => void;
  onToggleCompare: (companyNumber: string) => void;
}

export function CompanyTable({
  items,
  compareList,
  showMatchMeta,
  onInspect,
  onToggleCompare,
}: CompanyTableProps) {
  const [copiedCin, setCopiedCin] = useState<string | null>(null);

  const handleCopy = (e: React.MouseEvent, cin: string) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(cin);
    setCopiedCin(cin);
    window.setTimeout(() => setCopiedCin(null), 1400);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Company &amp; Former Name</th>
              <th className="px-4 py-3">CIN</th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3">Incorporated</th>
              <th className="px-4 py-3 text-right">Paid-Up Capital</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const { company, match } = item;
              const theme = getStatusTheme(company.status);
              const isCompared = compareList.includes(company.companyNumber);
              const canAdd = compareList.length < 3;

              return (
                <tr
                  key={company.companyNumber}
                  onClick={() => onInspect(item)}
                  className="cursor-pointer transition-colors hover:bg-blue-50/40"
                >
                  <td className="max-w-[300px] px-4 py-3 align-top">
                    <div className="font-display text-sm font-bold text-slate-950">
                      <HighlightedText text={company.name} spans={match.nameSpans} />
                    </div>
                    {company.oldName && (
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-800">
                        <History className="h-3 w-3 shrink-0" />
                        <span>
                          Formerly:{' '}
                          <HighlightedText
                            text={company.oldName}
                            spans={match.oldNameSpans}
                            highlightClassName="rounded bg-amber-200 px-0.5 font-semibold text-amber-950"
                          />
                        </span>
                      </div>
                    )}
                    {showMatchMeta && match.correctionHint && (
                      <div className="mt-1 text-[10px] font-medium text-blue-700">
                        {match.correctionHint}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3 align-top">
                    <div className="inline-flex items-center gap-1.5">
                      <code className="tabular-numerals font-mono text-[11px] font-semibold text-slate-800">
                        <HighlightedText
                          text={company.companyNumber}
                          spans={match.cinSpans}
                        />
                      </code>
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, company.companyNumber)}
                        aria-label={`Copy ${company.companyNumber}`}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                      >
                        {copiedCin === company.companyNumber ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3 align-top font-medium text-slate-700">
                    {company.state}
                  </td>

                  <td className="tabular-numerals px-4 py-3 align-top font-mono text-[11px] text-slate-700">
                    {formatIncorporationDate(company.incorporated)}
                  </td>

                  <td
                    className="tabular-numerals px-4 py-3 align-top text-right font-mono font-semibold text-slate-900"
                    title={formatInrExact(company.paidUpCapitalInr)}
                  >
                    {formatInrCompact(company.paidUpCapitalInr)}
                  </td>

                  <td className="px-4 py-3 align-top">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${theme.pillClasses}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${theme.dotClasses}`} />
                      {company.status}
                    </span>
                  </td>

                  <td className="px-4 py-3 align-top text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(company.companyNumber);
                      }}
                      disabled={!isCompared && !canAdd}
                      aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                        isCompared
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : canAdd
                            ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            : 'cursor-not-allowed border-slate-100 text-slate-300'
                      }`}
                    >
                      <Scale className="h-3 w-3" />
                      <span>{isCompared ? 'Pinned' : 'Pin'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
