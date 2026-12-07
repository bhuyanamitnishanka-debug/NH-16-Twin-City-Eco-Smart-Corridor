import { X, Compass, ShieldCheck, IndianRupee, BookOpen, Maximize2 } from 'lucide-react';
import { CAD_REFERENCE_PLATES, type CorridorZone } from '../data/corridorData.ts';

interface ZoneInfoCardProps {
  zone: CorridorZone | null;
  onClose: () => void;
  onAskAiAboutZone: (zone: CorridorZone) => void;
  onOpenStoryForZone: (zone: CorridorZone) => void;
}

export function ZoneInfoCard({
  zone,
  onClose,
  onAskAiAboutZone,
  onOpenStoryForZone,
}: ZoneInfoCardProps) {
  if (!zone) return null;

  const plate =
    CAD_REFERENCE_PLATES.find((p) => p.id === zone.referencePlateId) ?? CAD_REFERENCE_PLATES[0];

  return (
    <aside
      aria-label={`Zone ${zone.index} Engineering and Financial Dossier`}
      className="corridor-scroll fixed top-20 right-5 z-20 max-h-[calc(100vh-11.5rem)] w-[min(385px,calc(100vw-2.5rem))] overflow-y-auto rounded-xl border border-white/15 bg-[#0c121e]/92 p-5 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
            <span>Zone {zone.index}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{zone.category}</span>
          </div>
          <h2 className="mt-1 font-[var(--font-display)] text-lg font-bold leading-snug text-slate-50">
            {zone.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close zone dossier"
          className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
        <Compass className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="truncate">{zone.locationContext}</span>
      </div>

      {/* Architectural / CAD Reference Thumbnail */}
      <button
        type="button"
        onClick={() => onOpenStoryForZone(zone)}
        className="group mt-3 block w-full overflow-hidden rounded-lg border border-white/15 bg-slate-950 text-left"
        title="Open full CAD plate and engineering essay"
      >
        <img
          src={plate.src}
          alt={`${zone.name} — ${plate.title}`}
          className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#090e18] px-3 py-1.5 text-[11px]">
          <span className="truncate font-medium text-slate-300">{plate.title}</span>
          <span className="flex shrink-0 items-center gap-1 font-semibold text-amber-300">
            <Maximize2 className="h-3 w-3" />
            <span>View CAD</span>
          </span>
        </div>
      </button>

      {/* Storytelling Narrative Excerpt */}
      <div className="mt-3.5 border-t border-white/10 pt-3">
        <div className="text-xs font-semibold text-sky-300">{zone.storyTitle}</div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-300">
          {zone.engineeringEssay}
        </p>
      </div>

      <div className="mt-3.5 border-t border-white/10 pt-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>Engineering Specifications</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-300">
          {zone.specs.map((spec) => (
            <li key={spec} className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
              <span>{spec}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
        <div>
          <div className="text-[11px] text-slate-400">CAPEX</div>
          <div className="mt-0.5 font-[var(--font-mono)] text-sm font-semibold text-slate-50 tabular-nums">
            ₹{zone.capexCr.toFixed(2)} Cr
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">Revenue / Yr</div>
          <div className="mt-0.5 font-[var(--font-mono)] text-sm font-semibold text-emerald-400 tabular-nums">
            ₹{zone.annualRevenueCr.toFixed(2)} Cr
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">Payback</div>
          <div className="mt-0.5 font-[var(--font-mono)] text-sm font-semibold text-amber-300 tabular-nums">
            {zone.paybackYears.toFixed(1)} yrs
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onOpenStoryForZone(zone)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          <span>All CAD & Story</span>
        </button>

        <button
          type="button"
          onClick={() => onAskAiAboutZone(zone)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
        >
          <IndianRupee className="h-3.5 w-3.5 shrink-0" />
          <span>Ask Vasuki AI</span>
        </button>
      </div>
    </aside>
  );
}
