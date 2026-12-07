import { useEffect, useRef, useState } from 'react';
import {
  X,
  BookOpen,
  Compass,
  Layers,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import {
  CAD_REFERENCE_PLATES,
  CORRIDOR_OVERVIEW,
  CORRIDOR_ZONES,
  type CadReferencePlate,
  type CorridorZone,
} from '../data/corridorData.ts';

interface StoryBlueprintDrawerProps {
  open: boolean;
  initialTab?: 'story' | 'plates';
  focusZoneId?: string | null;
  onClose: () => void;
  onFocusZone: (zone: CorridorZone) => void;
}

export function StoryBlueprintDrawer({
  open,
  initialTab = 'story',
  focusZoneId,
  onClose,
  onFocusZone,
}: StoryBlueprintDrawerProps) {
  const [activeTab, setActiveTab] = useState<'story' | 'plates'>(initialTab);
  const [selectedPlateId, setSelectedPlateId] = useState<string>(CAD_REFERENCE_PLATES[0].id);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const zoneRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || activeTab !== 'story' || !focusZoneId) return;
    const el = zoneRefs.current[focusZoneId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [open, activeTab, focusZoneId]);

  if (!open) return null;

  const activePlate: CadReferencePlate =
    CAD_REFERENCE_PLATES.find((p) => p.id === selectedPlateId) ?? CAD_REFERENCE_PLATES[0];

  const openLightboxById = (plateId: string) => {
    const idx = CAD_REFERENCE_PLATES.findIndex((p) => p.id === plateId);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const lightboxPlate =
    lightboxIndex !== null ? CAD_REFERENCE_PLATES[lightboxIndex] : null;

  return (
    <>
      <div
        role="dialog"
        aria-label="Engineering Story and CAD Blueprints"
        className="fixed inset-y-0 right-0 z-40 flex w-[min(780px,100vw)] flex-col border-l border-white/15 bg-[#0c121e]/96 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>35 km Engineering Narrative & Visual Blueprints</span>
            </div>
            <h2 className="mt-0.5 truncate font-[var(--font-display)] text-lg font-bold text-slate-50">
              {CORRIDOR_OVERVIEW.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close storytelling and CAD drawer"
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-2.5">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('story')}
              className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'story'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              11-Zone Engineering Story
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('plates')}
              className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'plates'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              4 CAD & Masterplan Plates
            </button>
          </div>

          <span className="hidden font-[var(--font-mono)] text-[11px] text-slate-400 sm:inline">
            {CORRIDOR_OVERVIEW.windStandard}
          </span>
        </div>

        {/* Body */}
        <div className="corridor-scroll flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'story' ? (
            <div className="space-y-6">
              {/* Prologue Card */}
              <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Prologue · From Asphalt Strip to Living Civic Spine
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-200">
                  Spanning 35 kilometers from Cuttack-Gopalpur to Khandagiri-Bhubaneswar, this MoRTH and NHAI pilot reimagines every meter of highway right-of-way without acquiring an inch of private land. Follow the corridor mile by mile through eleven interlocking engineering chapters—combining 6.4+ MW of clean solar and wind energy, 200 km/h cyclone resilience, healthcare drone logistics, and Kalinga architectural heritage.
                </p>

                {/* Quick Chapter Jump Bar */}
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-amber-400/15 pt-3">
                  {CORRIDOR_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        const el = zoneRefs.current[z.id];
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        focusZoneId === z.id
                          ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                          : 'border-white/10 bg-[#0c121e]/70 text-slate-300 hover:border-amber-400/40 hover:text-white'
                      }`}
                    >
                      Z{z.index} · {z.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* 11 Chapters */}
              {CORRIDOR_ZONES.map((zone) => {
                const plate =
                  CAD_REFERENCE_PLATES.find((p) => p.id === zone.referencePlateId) ??
                  CAD_REFERENCE_PLATES[0];
                const isHighlighted = focusZoneId === zone.id;

                return (
                  <article
                    key={zone.id}
                    ref={(el) => {
                      zoneRefs.current[zone.id] = el;
                    }}
                    className={`rounded-xl border p-5 transition-colors ${
                      isHighlighted
                        ? 'border-amber-400/50 bg-white/[0.05]'
                        : 'border-white/10 bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                          <span>Zone {zone.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{zone.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-400 font-normal">{zone.locationContext}</span>
                        </div>
                        <h3 className="mt-1 font-[var(--font-display)] text-lg font-bold text-slate-50">
                          {zone.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-semibold text-sky-300">
                          {zone.storyTitle}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onFocusZone(zone);
                          onClose();
                        }}
                        className="flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        <span>Inspect in 3D</span>
                      </button>
                    </div>

                    {/* Reference Image Plate */}
                    <div className="mt-4 overflow-hidden rounded-lg border border-white/10 bg-slate-950">
                      <button
                        type="button"
                        onClick={() => openLightboxById(plate.id)}
                        className="group relative block w-full text-left"
                        title="Click to inspect full-resolution CAD plate"
                      >
                        <img
                          src={plate.src}
                          alt={`${zone.name} — ${plate.title}`}
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                        />
                        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#090e18] px-3.5 py-2 text-xs">
                          <span className="truncate font-medium text-slate-200">
                            {plate.badge} · {plate.title}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 text-amber-300">
                            <Maximize2 className="h-3 w-3" />
                            <span>Zoom Plate</span>
                          </span>
                        </div>
                      </button>
                    </div>

                    {/* Engineering Storytelling Essay */}
                    <p className="mt-4 text-[13.5px] leading-relaxed text-slate-200">
                      {zone.engineeringEssay}
                    </p>

                    {/* Specs + Metrics Footer */}
                    <div className="mt-4 grid gap-4 border-t border-white/10 pt-3.5 sm:grid-cols-[1fr_auto]">
                      <div>
                        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Key Engineering Assemblies</span>
                        </div>
                        <ul className="grid gap-1 text-xs text-slate-300 sm:grid-cols-2">
                          {zone.specs.map((s) => (
                            <li key={s} className="flex items-start gap-1.5">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center gap-4 border-t border-white/10 pt-3 sm:border-t-0 sm:border-l sm:pl-4 sm:pt-0">
                        <div>
                          <div className="text-[10px] text-slate-400">CAPEX</div>
                          <div className="font-[var(--font-mono)] text-xs font-bold text-slate-50 tabular-nums">
                            ₹{zone.capexCr.toFixed(2)} Cr
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">Rev/Yr</div>
                          <div className="font-[var(--font-mono)] text-xs font-bold text-emerald-400 tabular-nums">
                            ₹{zone.annualRevenueCr.toFixed(2)} Cr
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400">Payback</div>
                          <div className="font-[var(--font-mono)] text-xs font-bold text-amber-300 tabular-nums">
                            {zone.paybackYears.toFixed(1)}y
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Plate Selector Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {CAD_REFERENCE_PLATES.map((plate) => {
                  const active = plate.id === activePlate.id;
                  return (
                    <button
                      key={plate.id}
                      type="button"
                      onClick={() => setSelectedPlateId(plate.id)}
                      className={`overflow-hidden rounded-lg border text-left transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/15'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                      }`}
                    >
                      <img
                        src={plate.src}
                        alt={plate.title}
                        className="aspect-[16/9] w-full object-cover"
                      />
                      <div className="p-2">
                        <div className="text-[10px] font-semibold text-amber-400 truncate">
                          {plate.badge}
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-slate-100 line-clamp-2">
                          {plate.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Large Plate View */}
              <div className="overflow-hidden rounded-xl border border-white/15 bg-slate-950">
                <div className="relative">
                  <img
                    src={activePlate.src}
                    alt={activePlate.title}
                    className="w-full object-contain bg-slate-950 max-h-[420px]"
                  />
                  <button
                    type="button"
                    onClick={() => openLightboxById(activePlate.id)}
                    className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-lg border border-white/20 bg-[#0c121e]/90 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-amber-500 hover:text-slate-950 transition-colors"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Fullscreen CAD View</span>
                  </button>
                </div>

                <div className="border-t border-white/10 bg-[#0c121e] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-400">
                      {activePlate.badge}
                    </span>
                    <span className="font-[var(--font-mono)] text-[11px] text-slate-400">
                      Zones Featured: {activePlate.highlightedZones.map((n) => `Z${n}`).join(' · ')}
                    </span>
                  </div>
                  <h3 className="mt-1 font-[var(--font-display)] text-lg font-bold text-slate-50">
                    {activePlate.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-300">
                    {activePlate.caption}
                  </p>

                  {/* Jump straight to any featured zone in 3D or Story */}
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                    {activePlate.highlightedZones.map((zoneIdx) => {
                      const z = CORRIDOR_ZONES.find((item) => item.index === zoneIdx);
                      if (!z) return null;
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => {
                            onFocusZone(z);
                            onClose();
                          }}
                          className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/50 hover:text-amber-300 whitespace-nowrap"
                        >
                          <Layers className="h-3 w-3 text-amber-400" />
                          <span>
                            Fly to Z{z.index}: {z.shortName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxPlate && (
        <div
          role="dialog"
          aria-label={lightboxPlate.title}
          className="fixed inset-0 z-50 flex flex-col bg-[#060a12]/97 p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-amber-400">{lightboxPlate.badge}</div>
              <h3 className="truncate font-[var(--font-display)] text-base font-bold text-slate-50 sm:text-lg">
                {lightboxPlate.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((idx) =>
                    idx !== null
                      ? (idx - 1 + CAD_REFERENCE_PLATES.length) % CAD_REFERENCE_PLATES.length
                      : 0,
                  )
                }
                aria-label="Previous plate"
                className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 hover:bg-white/15"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((idx) =>
                    idx !== null ? (idx + 1) % CAD_REFERENCE_PLATES.length : 0,
                  )
                }
                aria-label="Next plate"
                className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-200 hover:bg-white/15"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close fullscreen plate"
                className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-white/20"
              >
                Close
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-hidden py-4">
            <img
              src={lightboxPlate.src}
              alt={lightboxPlate.title}
              className="max-h-full max-w-full rounded-lg border border-white/10 object-contain"
            />
          </div>

          <p className="mx-auto max-w-4xl text-center text-xs leading-relaxed text-slate-300 sm:text-sm">
            {lightboxPlate.caption}
          </p>
        </div>
      )}
    </>
  );
}
