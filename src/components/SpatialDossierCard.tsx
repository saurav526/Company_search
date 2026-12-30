// Interactive 3D spotlight card in the hero section that responds smoothly to cursor movement and previews a featured company.
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Building2, Calendar, Copy, Check, History, IndianRupee, MapPin } from 'lucide-react';
import { formatIncorporationDate, formatInrCompact, formatInrExact } from '../lib/formatters';
import type { RankedCompany } from '../lib/search/types';
import { getStatusTheme } from '../lib/statusTheme';

interface SpatialDossierCardProps {
  featured: RankedCompany;
  isLiveMatch: boolean;
  onInspect: (item: RankedCompany) => void;
}

export function SpatialDossierCard({
  featured,
  isLiveMatch,
  onInspect,
}: SpatialDossierCardProps) {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [copied, setCopied] = useState(false);

  const { company, match } = featured;
  const theme = getStatusTheme(company.status);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -(py * 7.5), ry: px * 9.5 });
  };

  const handleCopyCin = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(company.companyNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="perspective-stage relative">
      {/* Studio floor pedestal shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-4 left-1/2 h-6 w-4/5 -translate-x-1/2 rounded-full bg-slate-950/45 blur-xl"
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, rotateY: -8, scale: 0.97, y: 10 }}
        animate={{
          opacity: 1,
          rotateX: tilt.rx,
          rotateY: tilt.ry,
          scale: 1,
          y: 0,
        }}
        transition={{ type: 'spring', stiffness: 230, damping: 24 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{ transformPerspective: 1150, transformStyle: 'preserve-3d' }}
        onClick={() => onInspect(featured)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspect(featured);
          }
        }}
        className="preserve-3d group relative cursor-pointer rounded-2xl border border-white/15 bg-white p-4 text-left text-slate-900 shadow-[0_24px_60px_rgba(2,8,23,0.45)] ring-1 ring-inset ring-white/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:p-5"
      >
        {/* Subtle studio corner stage wash */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${theme.stageGradient} opacity-65`}
        />
        {/* Watermark motif */}
        <Building2
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 -right-3 h-28 w-28 -rotate-12 text-slate-900/[0.045]"
        />

        <div className="relative z-10 flex flex-col gap-3.5">
          {/* Top telemetry bar */}
          <div className="depth-z-sm flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/95 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {isLiveMatch ? 'Top Live Match' : 'Sample Entity Dossier'}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${theme.pillClasses}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${theme.dotClasses}`} />
              {company.status}
            </span>
          </div>

          {/* Matted central dossier block */}
          <div className="depth-z-md rounded-xl border border-slate-200/90 bg-white/95 p-3.5 shadow-sm ring-1 ring-black/[0.03]">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="line-clamp-2 font-display text-base font-bold leading-snug text-slate-950 sm:text-lg">
                  {company.name}
                </h2>
                {company.oldName && (
                  <p className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-md border border-amber-200/80 bg-amber-50/80 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                    <History className="h-3 w-3 shrink-0 text-amber-700" />
                    <span className="truncate">Formerly: {company.oldName}</span>
                  </p>
                )}
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600" />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
              <code className="tabular-numerals font-mono text-xs font-semibold tracking-wide text-slate-800">
                {company.companyNumber}
              </code>
              <button
                type="button"
                onClick={handleCopyCin}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                aria-label="Copy company CIN"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy CIN</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Disambiguation key facts grid */}
          <div className="depth-z-sm grid grid-cols-3 gap-2">
            <div className="min-w-0 rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">RoC State</span>
              </div>
              <p className="mt-0.5 truncate text-xs font-semibold text-slate-900">
                {company.state}
              </p>
            </div>

            <div className="min-w-0 rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <Calendar className="h-3 w-3 shrink-0" />
                <span className="truncate">Incorp.</span>
              </div>
              <p className="tabular-numerals mt-0.5 truncate font-mono text-[11px] font-semibold text-slate-900">
                {formatIncorporationDate(company.incorporated)}
              </p>
            </div>

            <div className="min-w-0 rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                <IndianRupee className="h-3 w-3 shrink-0" />
                <span className="truncate">Paid-Up</span>
              </div>
              <p
                className="tabular-numerals mt-0.5 truncate font-mono text-[11px] font-semibold text-slate-900"
                title={formatInrExact(company.paidUpCapitalInr)}
              >
                {formatInrCompact(company.paidUpCapitalInr)}
              </p>
            </div>
          </div>

          {isLiveMatch && match.correctionHint && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-blue-200/90 bg-blue-50/90 px-3 py-1.5 text-[11px] font-medium text-blue-900">
              <span className="truncate">{match.correctionHint}</span>
              <span className="tabular-numerals shrink-0 font-mono font-semibold text-blue-700">
                {match.confidence}%
              </span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
