// Slide-over inspector drawer showing decoded CIN details, due-diligence status notes, and same-name sibling companies.
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Building2,
  Check,
  Copy,
  FileCheck2,
  History,
  Layers,
  Scale,
  X,
} from 'lucide-react';
import {
  decodeCin,
  formatIncorporationDate,
  formatInrCompact,
  formatInrExact,
  getCompanyAgeLabel,
  getRocOfficeLabel,
} from '../lib/formatters';
import type { CompanyRecord, RankedCompany } from '../lib/search/types';
import { getStatusTheme } from '../lib/statusTheme';

interface CompanyDetailDrawerProps {
  item: RankedCompany | null;
  allCompanies: CompanyRecord[];
  compareList: string[];
  onClose: () => void;
  onSelectSibling: (company: CompanyRecord) => void;
  onToggleCompare: (companyNumber: string) => void;
}

export function CompanyDetailDrawer({
  item,
  allCompanies,
  compareList,
  onClose,
  onSelectSibling,
  onToggleCompare,
}: CompanyDetailDrawerProps) {
  const prefersReduced = useReducedMotion();
  const [copiedCin, setCopiedCin] = useState(false);
  const [copiedAudit, setCopiedAudit] = useState(false);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  const company = item?.company ?? null;
  const decoded = company ? decodeCin(company.companyNumber) : null;
  const theme = company ? getStatusTheme(company.status) : null;

  const siblings = company
    ? allCompanies.filter(
        (c) =>
          c.nameLower === company.nameLower &&
          c.companyNumber !== company.companyNumber
      )
    : [];

  const handleCopyCin = () => {
    if (!company) return;
    navigator.clipboard?.writeText(company.companyNumber);
    setCopiedCin(true);
    window.setTimeout(() => setCopiedCin(false), 1600);
  };

  const handleCopyAuditCitation = () => {
    if (!company) return;
    const lines = [
      `Entity Name: ${company.name}`,
      company.oldName ? `Former Name: ${company.oldName}` : null,
      `CIN: ${company.companyNumber}`,
      `Status: ${company.status}`,
      `Jurisdiction: ${company.state} (${decoded ? getRocOfficeLabel(decoded.rocStateCode) : ''})`,
      `Incorporated: ${formatIncorporationDate(company.incorporated)} (${company.incorporated})`,
      `Paid-Up Capital: ${formatInrExact(company.paidUpCapitalInr)} (${formatInrCompact(company.paidUpCapitalInr)})`,
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard?.writeText(lines);
    setCopiedAudit(true);
    window.setTimeout(() => setCopiedAudit(false), 1800);
  };

  return (
    <AnimatePresence>
      {company && theme && decoded && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-company-name"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${theme.pillClasses}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${theme.dotClasses}`} />
                    {company.status}
                  </span>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {company.state}
                  </span>
                </div>
                <h2
                  id="drawer-company-name"
                  className="mt-2 font-display text-xl font-bold leading-snug text-slate-950"
                >
                  {company.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close company dossier"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Due-Diligence Status Note */}
              <div
                className={`rounded-xl border bg-gradient-to-br ${theme.stageGradient} p-4`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Compliance Standing
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {theme.dueDiligenceNote}
                </p>
              </div>

              {/* Former Name History */}
              {company.oldName && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    <History className="h-3.5 w-3.5" />
                    <span>Name Change Record</span>
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-800">Previously Registered As:</span>{' '}
                      {company.oldName}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-800">Current Registered Name:</span>{' '}
                      {company.name}
                    </p>
                  </div>
                </div>
              )}

              {/* Decoded CIN Anatomy */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Corporate Identification Number (CIN)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCin}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {copiedCin ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy CIN</span>
                      </>
                    )}
                  </button>
                </div>

                {decoded.valid ? (
                  <>
                    <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-xs font-bold">
                      <span className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-blue-900">
                        {decoded.listingCode}
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-800">
                        {decoded.nicCode}
                      </span>
                      <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-emerald-900">
                        {decoded.rocStateCode}
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-800">
                        {decoded.incorporationYear}
                      </span>
                      <span className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-amber-900">
                        {decoded.companyClassCode}
                      </span>
                      <span className="rounded-lg border border-slate-300 bg-slate-900 px-2.5 py-1 text-white">
                        {decoded.registrationNumber}
                      </span>
                    </div>

                    <dl className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                        <dt className="text-[10px] font-semibold uppercase text-slate-400">
                          Listing Status
                        </dt>
                        <dd className="mt-0.5 font-semibold text-slate-800">
                          {decoded.listingLabel} ({decoded.listingCode})
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                        <dt className="text-[10px] font-semibold uppercase text-slate-400">
                          Company Class
                        </dt>
                        <dd className="mt-0.5 font-semibold text-slate-800">
                          {decoded.companyClassLabel}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                        <dt className="text-[10px] font-semibold uppercase text-slate-400">
                          NIC Activity Code
                        </dt>
                        <dd className="tabular-numerals mt-0.5 font-mono font-semibold text-slate-800">
                          {decoded.nicCode}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                        <dt className="text-[10px] font-semibold uppercase text-slate-400">
                          RoC Office
                        </dt>
                        <dd className="mt-0.5 font-semibold text-slate-800">
                          {getRocOfficeLabel(decoded.rocStateCode)}
                        </dd>
                      </div>
                    </dl>
                  </>
                ) : (
                  <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
                    {company.companyNumber}
                  </p>
                )}
              </div>

              {/* Financial & Incorporation Metrics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Paid-Up Capital
                  </p>
                  <p className="tabular-numerals mt-1 font-mono text-lg font-bold text-slate-950">
                    {formatInrCompact(company.paidUpCapitalInr)}
                  </p>
                  <p className="tabular-numerals font-mono text-xs text-slate-500">
                    {formatInrExact(company.paidUpCapitalInr)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Date of Incorporation
                  </p>
                  <p className="tabular-numerals mt-1 font-mono text-lg font-bold text-slate-950">
                    {formatIncorporationDate(company.incorporated)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Entity age: {getCompanyAgeLabel(company.incorporated)} · ISO {company.incorporated}
                  </p>
                </div>
              </div>

              {/* Same-Name Siblings for Disambiguation */}
              {siblings.length > 0 && (
                <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-blue-950">
                    <Layers className="h-4 w-4 text-blue-600" />
                    <span>
                      Other entities sharing this exact name ({siblings.length})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Verify state, incorporation date, and paid-up capital to confirm this is your target entity.
                  </p>

                  <div className="mt-3 space-y-2">
                    {siblings.map((sib) => {
                      const sibTheme = getStatusTheme(sib.status);
                      return (
                        <button
                          key={sib.companyNumber}
                          type="button"
                          onClick={() => onSelectSibling(sib)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-blue-300 hover:bg-blue-50/40"
                        >
                          <div className="min-w-0">
                            <code className="tabular-numerals block font-mono text-xs font-semibold text-slate-900">
                              {sib.companyNumber}
                            </code>
                            <p className="mt-0.5 truncate text-[11px] text-slate-600">
                              {sib.state} · {formatIncorporationDate(sib.incorporated)} ·{' '}
                              {formatInrCompact(sib.paidUpCapitalInr)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${sibTheme.pillClasses}`}
                          >
                            {sib.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => onToggleCompare(company.companyNumber)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  compareList.includes(company.companyNumber)
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Scale className="h-4 w-4" />
                <span>
                  {compareList.includes(company.companyNumber)
                    ? 'Pinned to Compare'
                    : 'Pin to Compare'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyAuditCitation}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0e1b33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172b4f]"
              >
                {copiedAudit ? (
                  <>
                    <FileCheck2 className="h-4 w-4 text-emerald-400" />
                    <span>Audit Summary Copied</span>
                  </>
                ) : (
                  <>
                    <Building2 className="h-4 w-4" />
                    <span>Copy CA Audit Summary</span>
                  </>
                )}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
