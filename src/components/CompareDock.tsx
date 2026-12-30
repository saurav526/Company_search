// Floating bottom comparison dock and modal to inspect up to three similarly named companies side by side.
import { AnimatePresence, motion } from 'framer-motion';
import { Scale, X } from 'lucide-react';
import {
  formatIncorporationDate,
  formatInrCompact,
  formatInrExact,
} from '../lib/formatters';
import type { CompanyRecord } from '../lib/search/types';
import { getStatusTheme } from '../lib/statusTheme';

interface CompareDockProps {
  pinnedCompanies: CompanyRecord[];
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onRemove: (companyNumber: string) => void;
  onClearAll: () => void;
}

export function CompareDock({
  pinnedCompanies,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onRemove,
  onClearAll,
}: CompareDockProps) {
  return (
    <>
      {/* Floating Sticky Dock */}
      <AnimatePresence>
        {pinnedCompanies.length > 0 && !modalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 inset-x-4 z-40 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-[#0e1b33]/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md sm:inset-x-auto sm:right-6 sm:left-auto sm:min-w-[420px]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-sky-300">
                <Scale className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold">
                  {pinnedCompanies.length} of 3 pinned to disambiguate
                </p>
                <p className="truncate text-[11px] text-slate-300">
                  {pinnedCompanies.map((c) => c.companyNumber.slice(-6)).join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClearAll}
                className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onOpenModal}
                disabled={pinnedCompanies.length < 2}
                className={`min-h-[36px] rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                  pinnedCompanies.length >= 2
                    ? 'bg-blue-600 text-white hover:bg-blue-500'
                    : 'cursor-not-allowed bg-white/10 text-slate-400'
                }`}
              >
                {pinnedCompanies.length >= 2 ? 'Compare Side-by-Side' : 'Pin 1 more'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {modalOpen && pinnedCompanies.length > 0 && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Compare pinned companies side by side"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseModal}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="relative z-10 max-h-[88vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-blue-600" />
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    Side-by-Side Entity Disambiguation
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onCloseModal}
                  aria-label="Close comparison"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-auto p-5">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="w-36 py-2 pr-4 font-bold uppercase tracking-wider text-slate-400">
                        Attribute
                      </th>
                      {pinnedCompanies.map((c) => (
                        <th key={c.companyNumber} className="px-3 py-2 align-top">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-sm font-bold text-slate-950">
                              {c.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(c.companyNumber)}
                              aria-label={`Remove ${c.companyNumber}`}
                              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">CIN</td>
                      {pinnedCompanies.map((c) => (
                        <td
                          key={c.companyNumber}
                          className="tabular-numerals px-3 py-3 font-mono font-semibold text-slate-900"
                        >
                          {c.companyNumber}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Status</td>
                      {pinnedCompanies.map((c) => {
                        const theme = getStatusTheme(c.status);
                        return (
                          <td key={c.companyNumber} className="px-3 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.pillClasses}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${theme.dotClasses}`} />
                              {c.status}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">RoC State</td>
                      {pinnedCompanies.map((c) => (
                        <td key={c.companyNumber} className="px-3 py-3 font-semibold text-slate-800">
                          {c.state}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Incorporated</td>
                      {pinnedCompanies.map((c) => (
                        <td
                          key={c.companyNumber}
                          className="tabular-numerals px-3 py-3 font-mono text-slate-800"
                        >
                          {formatIncorporationDate(c.incorporated)} ({c.incorporated})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Paid-Up Capital</td>
                      {pinnedCompanies.map((c) => (
                        <td
                          key={c.companyNumber}
                          className="tabular-numerals px-3 py-3 font-mono font-bold text-slate-950"
                        >
                          {formatInrCompact(c.paidUpCapitalInr)}{' '}
                          <span className="block text-[11px] font-normal text-slate-500">
                            {formatInrExact(c.paidUpCapitalInr)}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-500">Former Name</td>
                      {pinnedCompanies.map((c) => (
                        <td key={c.companyNumber} className="px-3 py-3 text-slate-700">
                          {c.oldName ? (
                            <span className="font-medium text-amber-900">{c.oldName}</span>
                          ) : (
                            <span className="text-slate-400">None recorded</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
