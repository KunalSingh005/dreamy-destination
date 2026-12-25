import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Compass, Plane } from 'lucide-react';
import {
  JOURNEY_DESTINATIONS,
  JOURNEY_STAGES,
  computeJourneyTelemetry,
  type JourneyTelemetry,
} from '../utils/journeyMath';
import { mountJourneyScene, type JourneySceneController } from '../three/journeyScene';

interface JourneyScrollytellingProps {
  onStartInquiry: (countryId: string) => void;
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function JourneyScrollytelling({ onStartInquiry }: JourneyScrollytellingProps) {
  const outerRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<JourneySceneController | null>(null);
  const prefersReduced = useReducedMotion();

  const [webglReady, setWebglReady] = useState(true);
  const [activeDestId, setActiveDestId] = useState<string>('dubai');
  const [userPickedDest, setUserPickedDest] = useState(false);
  const [telemetry, setTelemetry] = useState<JourneyTelemetry>(() => computeJourneyTelemetry(0));
  const lastStageRef = useRef(0);
  const userPickedRef = useRef(false);
  userPickedRef.current = userPickedDest;

  // Mount Three.js scene once in an isolated container outside React HUD overlays
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const controller = mountJourneyScene(host, 'dubai', prefersReduced ? 0.55 : 0);
    if (!controller) {
      setWebglReady(false);
      return;
    }
    controllerRef.current = controller;

    const onResize = () => {
      if (!canvasHostRef.current || !controllerRef.current) return;
      const r = canvasHostRef.current.getBoundingClientRect();
      controllerRef.current.resize(r.width, r.height);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      controller.dispose();
      controllerRef.current = null;
    };
  }, [prefersReduced]);

  // Synchronize scroll progress inside the tall pinned track to the 3D globe & chapter HUD
  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const section = outerRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = -rect.top / scrollable;
      const next = computeJourneyTelemetry(raw);

      controllerRef.current?.setTargetProgress(next.progress);
      setTelemetry(next);

      // Gently pivot to the chapter's featured destination unless user picked one manually
      if (next.stageIndex !== lastStageRef.current) {
        lastStageRef.current = next.stageIndex;
        if (!userPickedRef.current) {
          const suggested = JOURNEY_STAGES[next.stageIndex].targetDestId;
          setActiveDestId(suggested);
          controllerRef.current?.setActiveDestination(suggested);
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSelectDest = useCallback((destId: string) => {
    setUserPickedDest(true);
    setActiveDestId(destId);
    controllerRef.current?.setActiveDestination(destId);
  }, []);

  const handleJumpToStage = useCallback((stageIndex: number) => {
    const section = outerRef.current;
    if (!section) return;
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetFraction = (stageIndex + 0.35) / JOURNEY_STAGES.length;
    const top = section.offsetTop + targetFraction * scrollable;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    controllerRef.current?.setPointerParallax(nx, ny);
  }, []);

  const handlePointerLeave = useCallback(() => {
    controllerRef.current?.setPointerParallax(0, 0);
  }, []);

  const stage = JOURNEY_STAGES[telemetry.stageIndex];
  const activeDest =
    JOURNEY_DESTINATIONS.find((d) => d.id === activeDestId) ?? JOURNEY_DESTINATIONS[0];
  const pct = Math.round(telemetry.progress * 100);

  return (
    <section
      ref={outerRef}
      id="journey"
      aria-label="Interactive 3D travel and visa journey"
      className="relative h-[380vh] bg-[#060F1C] text-white"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-16 h-[calc(100vh-4rem)] min-h-[540px] w-full overflow-hidden bg-[#060F1C]"
      >
        {/* Dedicated Three.js Canvas Mount (isolated from React HUD re-renders) */}
        <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

        {/* Graceful fallback gradient if WebGL context cannot initialize */}
        {!webglReady && (
          <div
            aria-hidden="true"
            className="luxury-grid-navy absolute inset-0 bg-gradient-to-br from-[#060F1C] via-[#0B192C] to-[#122640]"
          />
        )}

        {/* Measured readability scrim on the left where editorial copy sits */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060F1C]/92 via-[#060F1C]/52 to-transparent lg:w-[62%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%] bg-gradient-to-t from-[#060F1C] via-[#060F1C]/88 to-transparent lg:h-44 lg:via-[#060F1C]/72"
        />

        {/* Semantic Editorial Story Layer */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-between px-5 pt-5 pb-20 sm:px-8 sm:py-10 lg:pb-10">
          {/* Top quiet route readout */}
          <div className="flex items-center justify-between gap-4">
            <p className="flex items-center gap-2.5 text-xs font-semibold text-[#E5C158] sm:text-sm">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#E5C158]" />
              <span>Scroll the Voyage</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span className="font-mono text-[11px] font-medium tabular-nums text-white/80 sm:text-xs">
                DEL → {activeDest.code}
              </span>
            </p>

            <div className="hidden items-center gap-5 font-mono text-[11px] tabular-nums text-white/75 sm:flex">
              <span>ALT {telemetry.altitudeFeet.toLocaleString('en-IN')} FT</span>
              <span aria-hidden="true" className="text-white/25">
                |
              </span>
              <span>{telemetry.speedKnots} KT</span>
              <span aria-hidden="true" className="text-white/25">
                |
              </span>
              <span className="text-[#E5C158]">{pct}%</span>
            </div>
          </div>

          {/* Left-aligned narrative chapter (leaves center & right 3D globe wide open on desktop, below globe on mobile) */}
          <div className="pointer-events-auto mt-auto max-w-[460px] pb-4 pt-2 lg:mt-0 lg:py-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.number}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: SMOOTH_EASE }}
              >
                <p className="flex items-center gap-2.5 font-mono text-xs tabular-nums text-[#E5C158]">
                  <span className="font-display text-2xl font-normal text-[#E5C158]">
                    {stage.number}
                  </span>
                  <span aria-hidden="true" className="text-white/35">
                    / 05
                  </span>
                  <span className="font-sans text-xs font-medium text-white/75">
                    {stage.eyebrow}
                  </span>
                </p>

                <h2 className="mt-3 font-display text-[clamp(1.75rem,3.1vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.025em] text-white [text-wrap:balance]">
                  {stage.title}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-[15px]">
                  {stage.description}
                </p>

                <p className="mt-4 text-xs font-medium text-[#E5C158]/90">{stage.detail}</p>

                {stage.index === JOURNEY_STAGES.length - 1 ? (
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onStartInquiry(activeDest.countryId)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#C89B3C] px-5 py-2.5 text-sm font-semibold text-[#0B192C] whitespace-nowrap transition-colors hover:bg-[#E5C158]"
                    >
                      <span>Start {activeDest.label} Inquiry</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <a
                      href="#visas"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-white/85 underline-offset-4 transition-colors hover:text-[#E5C158] hover:underline"
                    >
                      <span>Explore 14 Visa Guides</span>
                    </a>
                  </div>
                ) : (
                  <div className="mt-5 flex items-center gap-2 text-xs text-white/65">
                    <Compass className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                    <span>
                      Next route: {activeDest.label} ({activeDest.flightHours} from Delhi)
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Unified Bottom Journey Dock (no backdrop-blur over WebGL) */}
          <div className="pointer-events-auto mx-auto w-full max-w-[960px] rounded-lg border border-white/14 bg-[#0B192C]/92 px-3 py-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:px-5 sm:py-3">
            {/* Chapter Scrub Rail */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <nav
                aria-label="3D journey chapters"
                className="grid w-full grid-cols-5 gap-1 sm:flex sm:w-auto sm:items-center sm:gap-2"
              >
                {JOURNEY_STAGES.map((item) => {
                  const isActive = item.index === telemetry.stageIndex;
                  const isPassed = item.index < telemetry.stageIndex;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      onClick={() => handleJumpToStage(item.index)}
                      className={`inline-flex min-h-[34px] flex-col items-center justify-center gap-0 rounded px-1 py-1 text-[10px] font-medium whitespace-nowrap transition-colors sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                        isActive
                          ? 'bg-[#E5C158] text-[#0B192C]'
                          : isPassed
                            ? 'text-[#E5C158]/90 hover:bg-white/8'
                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span className="font-mono text-[10px] leading-none tabular-nums">{item.number}</span>
                      <span className="leading-tight sm:leading-normal">{item.shortLabel}</span>
                    </button>
                  );
                })}
              </nav>

              <span className="hidden items-center gap-1.5 font-mono text-[11px] tabular-nums text-white/75 md:inline-flex">
                <Plane className="h-3.5 w-3.5 text-[#E5C158]" aria-hidden="true" />
                {activeDest.city}
              </span>
            </div>

            {/* Destination Route Selector */}
            <div className="mt-2 flex items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Select 3D flight destination"
                className="grid w-full grid-cols-3 gap-1 sm:flex sm:w-auto sm:items-center"
              >
                {JOURNEY_DESTINATIONS.map((dest) => {
                  const active = dest.id === activeDestId;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => handleSelectDest(dest.id)}
                      className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors sm:px-2.5 ${
                        active
                          ? 'bg-white/14 text-[#E5C158]'
                          : 'text-white/62 hover:bg-white/6 hover:text-white'
                      }`}
                    >
                      <span>{dest.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onStartInquiry(activeDest.countryId)}
                className="hidden shrink-0 text-xs font-semibold text-[#E5C158] whitespace-nowrap transition-colors hover:text-white sm:inline-flex sm:items-center sm:gap-1"
              >
                <span>Quote</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
