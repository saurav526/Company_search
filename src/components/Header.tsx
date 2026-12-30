// Sticky top navigation bar with brand title, compare count, filtered CSV export, AI chat button, and full CSV download.
import { Bot, Download, FileSpreadsheet, Scale, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  totalCompanies: number;
  filteredCount: number;
  isFiltered: boolean;
  compareCount: number;
  onExportFiltered: () => void;
  onOpenCompare: () => void;
  onOpenAiChat: () => void;
}

export function Header({
  totalCompanies,
  filteredCount,
  isFiltered,
  compareCount,
  onExportFiltered,
  onOpenCompare,
  onOpenAiChat,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6">
        <a
          href="./"
          className="group flex min-w-0 items-center gap-2 sm:gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:rounded-lg"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0e1b33] text-white shadow-sm ring-1 ring-slate-900/10 transition-transform duration-200 group-hover:scale-[1.03]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                d="M5 4h12v3.4H8.8v2.9h6.8v3.3H8.8V20H5V4z"
                fill="currentColor"
              />
              <circle cx="18" cy="18" r="2.7" fill="#38bdf8" />
            </svg>
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-display text-lg font-extrabold tracking-tight text-slate-950">
                FileSure
              </span>
              <span className="hidden rounded-md border border-blue-200/90 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-800 sm:inline-block">
                Registry
              </span>
            </div>
            <p className="hidden truncate text-[11px] font-medium text-slate-500 sm:block">
              MCA Corporate Index · {totalCompanies} Registered Entities
            </p>
          </div>
        </a>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 lg:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>CA &amp; Legal Due-Diligence Edition</span>
          </div>

          {compareCount > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 sm:gap-1.5 sm:px-3"
            >
              <Scale className="h-3.5 w-3.5 shrink-0" />
              <span className="tabular-numerals">Compare ({compareCount})</span>
            </button>
          )}

          {isFiltered && filteredCount > 0 && (
            <button
              type="button"
              onClick={onExportFiltered}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
              title={`Export ${filteredCount} matching rows as CSV`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-blue-600" />
              <span className="tabular-numerals">Export ({filteredCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAiChat}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-900 transition-colors hover:border-blue-300 hover:bg-blue-100 sm:px-3"
            title="Open FileSure AI Registry Chat (Gemini 2.5 Flash)"
          >
            <Bot className="h-3.5 w-3.5 shrink-0 text-blue-700" />
            <span>AI Chat</span>
          </button>

          <a
            href="/companies.csv"
            download="companies.csv"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0e1b33] px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#172b4f] sm:px-3"
            title="Download full 600-company dataset (CSV)"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Download CSV</span>
            <span className="sm:hidden">CSV</span>
          </a>
        </div>
      </div>
    </header>
  );
}
