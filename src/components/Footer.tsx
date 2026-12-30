// Bottom footer showing keyboard shortcuts and a direct download link for the 600-company CSV dataset.
import { Download } from 'lucide-react';

export function Footer({ totalCompanies }: { totalCompanies: number }) {
  return (
    <footer className="mt-14 border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-1">
          <p className="font-semibold text-slate-700">
            FileSure Corporate Registry Concept · {totalCompanies} Synthetic Indian Corporate Records
          </p>
          <p>
            Shortcuts: press <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px]">/</kbd> to focus search,{' '}
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd> to close dossier inspector.
          </p>
        </div>

        <a
          href="/companies.csv"
          download="companies.csv"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
        >
          <Download className="h-3.5 w-3.5 text-blue-600" />
          <span>Download full company list (CSV)</span>
        </a>
      </div>
    </footer>
  );
}
