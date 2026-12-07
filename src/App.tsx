import { useEffect, useRef, useState } from 'react';
import {
  Sun,
  Moon,
  Wind,
  Play,
  Square,
  Compass,
  BarChart3,
  MessageSquareText,
  Download,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Grid3x3,
  Layers,
  BookOpen,
} from 'lucide-react';
import {
  CORRIDOR_OVERVIEW,
  CORRIDOR_ZONES,
  type CorridorZone,
} from './data/corridorData.ts';
import { CorridorSceneEngine } from './three/CorridorSceneEngine.ts';
import { ZoneInfoCard } from './components/ZoneInfoCard.tsx';
import { FinancialDrawer } from './components/FinancialDrawer.tsx';
import { AiAssistantDrawer } from './components/AiAssistantDrawer.tsx';
import { StoryBlueprintDrawer } from './components/StoryBlueprintDrawer.tsx';
import { buildStandaloneCorridorHtml } from './utils/exportStandaloneHtml.ts';

type ActiveDrawer = 'none' | 'financials' | 'ai' | 'story';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CorridorSceneEngine | null>(null);

  const [selectedZone, setSelectedZone] = useState<CorridorZone | null>(null);
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [lightingMode, setLightingMode] = useState<'day' | 'night'>('day');
  const [cycloneMode, setCycloneMode] = useState(false);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [explodedMode, setExplodedMode] = useState(false);
  const [isHudCollapsed, setIsHudCollapsed] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Initialize Three.js Digital Twin Engine once in isolated ref container
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const engine = new CorridorSceneEngine(mountEl, {
      onSelectZone: (zone) => {
        setSelectedZone(zone);
        setIsAutoTour(false);
      },
      onTourZoneChange: (zone) => {
        setSelectedZone(zone);
      },
      onUserCancelTour: () => {
        setIsAutoTour(false);
      },
      onContextLossChange: (lost) => {
        setContextLost(lost);
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync lighting and cyclone simulation toggles to engine
  useEffect(() => {
    engineRef.current?.setLightingMode(lightingMode);
  }, [lightingMode]);

  useEffect(() => {
    engineRef.current?.setCycloneMode(cycloneMode);
  }, [cycloneMode]);

  useEffect(() => {
    engineRef.current?.setWireframeMode(wireframeMode);
  }, [wireframeMode]);

  useEffect(() => {
    engineRef.current?.setExplodedMode(explodedMode);
  }, [explodedMode]);

  // Keyboard shortcuts: H toggles HUD dock, Esc closes card/drawers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

      if (e.key === 'h' || e.key === 'H') {
        setIsHudCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (activeDrawer !== 'none') setActiveDrawer('none');
        else setSelectedZone(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDrawer]);

  const handleSelectZone = (zone: CorridorZone) => {
    setSelectedZone(zone);
    setIsAutoTour(false);
    engineRef.current?.focusZone(zone);
  };

  const handleResetOverview = () => {
    setSelectedZone(null);
    setIsAutoTour(false);
    engineRef.current?.resetOverview();
  };

  const handleToggleAutoTour = () => {
    const next = !isAutoTour;
    setIsAutoTour(next);
    engineRef.current?.setAutoTour(next);
  };

  const handleExportHtml = () => {
    const htmlContent = buildStandaloneCorridorHtml();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAskAiAboutZone = (zone: CorridorZone) => {
    setPendingAiPrompt(
      `Provide an executive summary of Zone ${zone.index} (${zone.name}), including its engineering specs, ₹${zone.capexCr.toFixed(2)} Cr CAPEX, ₹${zone.annualRevenueCr.toFixed(2)} Cr annual revenue, and ${zone.paybackYears.toFixed(1)}-year payback.`,
    );
    setActiveDrawer('ai');
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0c121e] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 h-full w-full" />

      {/* Graceful WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0c121e]/95 p-6 text-center">
          <AlertTriangle className="mb-3 h-10 w-10 text-amber-400" />
          <h2 className="font-[var(--font-display)] text-xl font-bold text-slate-50">
            3D Viewport Context Suspended
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-300">
            Your browser temporarily paused WebGL graphics resources. Reload or restore the tab to resume the 3D corridor walkthrough.
          </p>
        </div>
      )}

      {/* Minimal Top Identity Bar */}
      <header className="pointer-events-auto fixed top-4 left-5 right-5 z-20 flex items-center justify-between gap-6 rounded-xl border border-white/15 bg-[#0c121e]/88 px-5 py-2.5 shadow-lg">
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="shrink-0 font-[var(--font-display)] text-base font-bold tracking-tight text-slate-50 whitespace-nowrap sm:text-lg">
            {CORRIDOR_OVERVIEW.title}
          </h1>
          <span className="hidden truncate text-xs text-slate-400 md:inline">
            {CORRIDOR_OVERVIEW.subtitle}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4 text-xs">
          <span className="hidden font-[var(--font-mono)] text-slate-300 tabular-nums lg:inline">
            CAPEX ₹{CORRIDOR_OVERVIEW.totalCapexCr.toFixed(2)} Cr · EBITDA ₹{CORRIDOR_OVERVIEW.annualEbitdaCr.toFixed(2)} Cr/yr
          </span>
          <span className="font-semibold text-amber-400 whitespace-nowrap">
            {CORRIDOR_OVERVIEW.attribution}
          </span>
        </div>
      </header>

      {/* Wind Zone V Cyclone Safety Mode Banner */}
      {cycloneMode && (
        <div
          role="status"
          className="fixed top-[72px] left-1/2 z-20 -translate-x-1/2 rounded-lg border border-rose-400/50 bg-rose-950/92 px-4 py-2 text-center text-xs font-semibold text-rose-100 shadow-lg whitespace-nowrap"
        >
          Wind Zone V Cyclone Safety Mode (200 km/h) · Median Solar Canopies Folded to 0° Aerodynamic Lock
        </div>
      )}

      {/* Zone Dossier Card (Shown on Zone Selection or Tour) */}
      <ZoneInfoCard
        zone={selectedZone}
        onClose={() => setSelectedZone(null)}
        onAskAiAboutZone={handleAskAiAboutZone}
        onOpenStoryForZone={(zone) => {
          setSelectedZone(zone);
          setActiveDrawer('story');
        }}
      />

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div
        className={`fixed bottom-4 left-1/2 z-30 flex w-[min(980px,94vw)] -translate-x-1/2 flex-col items-center transition-transform duration-300 ease-out ${
          isHudCollapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsHudCollapsed((prev) => !prev)}
          className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0c121e]/92 px-3.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:text-white whitespace-nowrap"
        >
          {isHudCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Controls (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls (H)</span>
            </>
          )}
        </button>

        <div className="w-full rounded-2xl border border-white/15 bg-[#0c121e]/92 p-3 shadow-2xl">
          {/* 11-Zone Quick-Jump Navigator Strip */}
          <div className="corridor-scroll flex items-center gap-1.5 overflow-x-auto pb-2">
            {CORRIDOR_ZONES.map((zone) => {
              const isActive = selectedZone?.id === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => handleSelectZone(zone)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                      : 'border-white/10 bg-white/[0.05] text-slate-200 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  <span className="font-[var(--font-mono)] opacity-80">{zone.index}.</span>{' '}
                  {zone.shortName}
                </button>
              );
            })}
          </div>

          {/* Primary Simulation & Drawer Controls Row */}
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetOverview}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.14] whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5 text-slate-300" />
                <span>Overview</span>
              </button>

              <button
                type="button"
                onClick={handleToggleAutoTour}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isAutoTour
                    ? 'border-amber-400 bg-amber-500 text-slate-950'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                {isAutoTour ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isAutoTour ? 'Stop Tour' : 'Auto-Drive Tour'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLightingMode((m) => (m === 'day' ? 'night' : 'day'))}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  lightingMode === 'night'
                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                {lightingMode === 'night' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-300" />
                    <span>Daylight</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-sky-300" />
                    <span>Night Mode</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCycloneMode((c) => !c)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  cycloneMode
                    ? 'border-rose-400 bg-rose-600 text-white'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                <Wind className="h-3.5 w-3.5" />
                <span>Cyclone 200 km/h</span>
              </button>

              <button
                type="button"
                onClick={() => setWireframeMode((w) => !w)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  wireframeMode
                    ? 'border-sky-400 bg-sky-500 text-slate-950'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                <Grid3x3 className="h-3.5 w-3.5" />
                <span>CAD Wireframe</span>
              </button>

              <button
                type="button"
                onClick={() => setExplodedMode((ex) => !ex)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  explodedMode
                    ? 'border-amber-400 bg-amber-500 text-slate-950'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Exploded View</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setActiveDrawer((d) => (d === 'story' ? 'none' : 'story'))
                }
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeDrawer === 'story'
                    ? 'border-sky-400 bg-sky-500 text-slate-950'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>CAD & Story</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveDrawer((d) => (d === 'financials' ? 'none' : 'financials'))
                }
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeDrawer === 'financials'
                    ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>BOT / PPP Model</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveDrawer((d) => (d === 'ai' ? 'none' : 'ai'))}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeDrawer === 'ai'
                    ? 'border-amber-400 bg-amber-500 text-slate-950'
                    : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.14]'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>Ask Vasuki AI</span>
              </button>

              <button
                type="button"
                onClick={handleExportHtml}
                title="Download self-contained index.html for GitHub Pages"
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.14] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export HTML</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* On-Demand Engineering Story & CAD Blueprints Drawer */}
      <StoryBlueprintDrawer
        open={activeDrawer === 'story'}
        focusZoneId={selectedZone?.id ?? null}
        onClose={() => setActiveDrawer('none')}
        onFocusZone={handleSelectZone}
      />

      {/* On-Demand Financial & Clearances Drawer */}
      <FinancialDrawer
        open={activeDrawer === 'financials'}
        onClose={() => setActiveDrawer('none')}
        onFocusZone={handleSelectZone}
      />

      {/* On-Demand Vasuki-Indicus-AI Briefing Drawer */}
      <AiAssistantDrawer
        open={activeDrawer === 'ai'}
        activeZone={selectedZone}
        pendingPrompt={pendingAiPrompt}
        onClearPendingPrompt={() => setPendingAiPrompt(null)}
        onClose={() => setActiveDrawer('none')}
      />
    </div>
  );
}
