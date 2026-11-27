'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { ChamferedHud } from './ui/ChamferedHud';
import { FloatingToolbar } from './ui/FloatingToolbar';
import { Preloader } from './ui/Preloader';
import { RadialTelemetryGauge } from './ui/RadialTelemetryGauge';
import { ReadMoreDrawer } from './ui/ReadMoreDrawer';
import type { NormalizedBoundsInfo, ScrollChoreographyState } from '@/types/showcase';

const SceneCanvas = dynamic(
  () => import('./three/SceneCanvas').then((mod) => mod.SceneCanvas),
  { ssr: false },
);

const TECHNICAL_SPECS = [
  { label: 'MESH TOPOLOGY', value: '200,370 TRIS / 119,633 VERTS' },
  { label: 'CHASSIS NORMALIZATION', value: '0.12 -> 2.40M (Y = -1.20 BASE)' },
  { label: 'DRACO + WEBP PAYLOAD', value: '883 KB (98.1% COMPRESSED)' },
  { label: 'PBR MATERIAL ATLAS', value: 'BASECOLOR / METALROUGH / NORMAL' },
];

export function ExperienceShell() {
  const shellRef = useRef<HTMLDivElement>(null);
  const pinnedStageRef = useRef<HTMLDivElement>(null);
  const gridLayerRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const readMoreRef = useRef<HTMLDivElement>(null);
  const gaugeRef = useRef<HTMLDivElement>(null);
  const specsRef = useRef<HTMLDivElement>(null);

  const scrollStateRef = useRef<ScrollChoreographyState>({
    progress: 0,
    pbrDim: 0,
    blueprintMix: 0,
    polarity: 0,
  });

  const [modelReady, setModelReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [wireframeOverride, setWireframeOverride] = useState(false);
  const [rimLightingEnabled, setRimLightingEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [boundsInfo, setBoundsInfo] = useState<NormalizedBoundsInfo | null>(null);

  const handleModelReady = useCallback((bounds: NormalizedBoundsInfo) => {
    setBoundsInfo(bounds);
    setModelReady(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  // Track Fullscreen API state accurately
  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  // Lock page scroll cleanly while Preloader is visible
  useEffect(() => {
    if (!preloaderDone) {
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [preloaderDone]);

  // GSAP 250vh Pinned ScrollTrigger Choreography
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const rootEl = document.documentElement;
      const isCompact = () => window.innerWidth < 768;

      // Initial Stage 1 resting placement for the segmented radial gauge (bottom-left)
      gsap.set(gaugeRef.current, {
        xPercent: -50,
        yPercent: -50,
        x: () => (isCompact() ? 72 : 114),
        y: () => window.innerHeight - (isCompact() ? 74 : 106),
        scale: () => (isCompact() ? 0.72 : 1),
      });

      gsap.set(specsRef.current, {
        opacity: 0,
        y: 28,
        pointerEvents: 'none',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinnedStageRef.current,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 2.5)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            scrollStateRef.current.progress = p;
            scrollStateRef.current.pbrDim = gsap.utils.clamp(0, 1, p / 0.4);
            scrollStateRef.current.blueprintMix = gsap.utils.clamp(0, 1, (p - 0.4) / 0.3);
            scrollStateRef.current.polarity = gsap.utils.clamp(0, 1, (p - 0.4) / 0.3);

            if (heroCopyRef.current) {
              heroCopyRef.current.style.pointerEvents = p < 0.34 ? 'auto' : 'none';
            }
            if (readMoreRef.current) {
              readMoreRef.current.style.pointerEvents = p < 0.34 ? 'auto' : 'none';
            }
            if (specsRef.current) {
              specsRef.current.style.pointerEvents = p > 0.68 ? 'auto' : 'none';
            }
          },
        },
      });

      // Phase A: Scroll 0% -> 40%
      // Fade out hero copy & READ MORE card, translate radial gauge bottom-left -> dead center
      tl.to(
        [heroCopyRef.current, readMoreRef.current],
        {
          opacity: 0,
          y: -26,
          duration: 0.36,
          ease: 'power2.out',
        },
        0,
      )
        .to(
          gaugeRef.current,
          {
            x: () => window.innerWidth * 0.5,
            y: () => window.innerHeight * 0.5,
            scale: () => (isCompact() ? 0.92 : 1.08),
            duration: 0.4,
            ease: 'power2.inOut',
          },
          0,
        )
        // Phase B: Scroll 40% -> 70%
        // Polarity inversion (#050505 -> #FAFAFA), 1px grid reveal, HUD inversion, gauge center -> right side
        .to(
          rootEl,
          {
            '--surface-bg': '#FAFAFA',
            '--ink-primary': '#0B0C0E',
            '--ink-secondary': '#4B5563',
            '--ink-muted': '#6B7280',
            '--hud-bg': 'rgba(250, 250, 250, 0.84)',
            '--hud-border': 'rgba(11, 12, 14, 0.22)',
            '--hud-bracket': '#0B0C0E',
            '--glass-bg': 'rgba(255, 255, 255, 0.78)',
            '--glass-border': 'rgba(11, 12, 14, 0.14)',
            '--glass-hover': 'rgba(11, 12, 14, 0.08)',
            duration: 0.3,
            ease: 'none',
          },
          0.4,
        )
        .to(
          gridLayerRef.current,
          {
            opacity: 1,
            duration: 0.3,
            ease: 'none',
          },
          0.4,
        )
        .to(
          gaugeRef.current,
          {
            x: () => {
              if (isCompact()) return window.innerWidth - 68;
              const toolbarClearance = 164;
              return Math.max(window.innerWidth - toolbarClearance, window.innerWidth * 0.78);
            },
            y: () => (isCompact() ? 122 : window.innerHeight * 0.5),
            scale: () => (isCompact() ? 0.66 : window.innerWidth < 1200 ? 0.9 : 1),
            duration: 0.3,
            ease: 'power2.inOut',
          },
          0.4,
        )
        // Phase C: Scroll 70% -> 100%
        // Reveal left-aligned technical specs & portfolio case-study alongside centered full-body blueprint
        .to(
          specsRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
          },
          0.7,
        );
    }, shellRef);

    return () => ctx.revert();
  }, []);

  const scrollToProgress = useCallback((targetRatio: number) => {
    const maxScroll = Math.round(window.innerHeight * 2.5);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.round(maxScroll * targetRatio),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes/browsers
    }
  }, []);

  return (
    <div ref={shellRef} className="relative min-h-screen w-full">
      {/* Fullscreen #050505 Preloader with Iridescent Glassmorphic Shader Sphere */}
      <Preloader modelReady={modelReady} onComplete={handlePreloaderComplete} />

      {/* Fixed Polarity-Reactive Background + 1px Architectural Drafting Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{ backgroundColor: 'var(--surface-bg)' }}
      >
        <div
          ref={gridLayerRef}
          className="architectural-grid absolute inset-0 opacity-0"
        />
      </div>

      {/* SSR-Disabled Client R3F 3D Canvas */}
      <SceneCanvas
        scrollStateRef={scrollStateRef}
        wireframeOverride={wireframeOverride}
        rimLightingEnabled={rimLightingEnabled}
        resetSignal={resetSignal}
        onModelReady={handleModelReady}
      />

      {/* Fixed Automotive Chamfered Top HUD Bar */}
      <ChamferedHud
        onJumpStage1={() => scrollToProgress(0)}
        onJumpStage2={() => scrollToProgress(0.95)}
        onToggleBlueprint={() => setWireframeOverride((v) => !v)}
        wireframeActive={wireframeOverride}
      />

      {/* Floating Right-Edge Vertical Glassmorphic Toolbar */}
      <FloatingToolbar
        wireframeOverride={wireframeOverride}
        rimLightingEnabled={rimLightingEnabled}
        isFullscreen={isFullscreen}
        onResetCamera={() => setResetSignal((n) => n + 1)}
        onToggleWireframe={() => setWireframeOverride((v) => !v)}
        onToggleRimLighting={() => setRimLightingEnabled((v) => !v)}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* 250vh Pinned Choreography Viewport (Stage 1 -> Stage 2) */}
      <main className="pointer-events-none relative z-20">
        <section
          ref={pinnedStageRef}
          aria-label="Noir Sentinel 3D Interactive Showcase"
          className="pointer-events-none relative z-20 h-dvh w-full overflow-hidden"
        >
          {/* Stage 1: Left Hero Column (outer centering wrapper prevents GSAP y-tween from overwriting -translate-y-1/2) */}
          <div className="pointer-events-none absolute right-14 bottom-[140px] left-4 z-20 max-w-[330px] md:top-1/2 md:right-auto md:bottom-auto md:left-10 md:max-w-[360px] md:-translate-y-1/2 lg:left-14 lg:max-w-[400px]">
            <div
              ref={heroCopyRef}
              className="pointer-events-auto rounded-xl bg-[#050505]/65 p-3.5 backdrop-blur-md md:rounded-none md:bg-transparent md:p-0 md:backdrop-blur-none"
            >
              <div className="mb-2 flex items-center gap-2.5 sm:mb-3">
                <span className="h-[1px] w-7 bg-[#38bdf8]" aria-hidden="true" />
                <span
                  className="font-mono text-[9px] tracking-[0.22em] uppercase sm:text-[10px] sm:tracking-[0.26em]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  AUTONOMOUS DIGITAL TWIN
                </span>
              </div>

              <h1
                className="text-2xl leading-[1.04] font-bold tracking-[-0.02em] sm:text-4xl lg:text-[52px]"
                style={{ color: 'var(--ink-primary)' }}
              >
                NOIR SENTINEL // 01
              </h1>

              <p
                className="mt-2.5 max-w-[34ch] text-xs leading-relaxed sm:mt-4 sm:text-[15px]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Real-time WebGL character study pairing dark obsidian armor PBR
                maps with a scroll-synchronized architectural blueprint pass.
              </p>

              <div className="mt-4 flex items-center gap-4 sm:mt-6">
                <button
                  type="button"
                  onClick={() => scrollToProgress(0.95)}
                  className="group inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8] sm:px-5 sm:py-2.5 sm:text-xs"
                  style={{
                    backgroundColor: 'var(--ink-primary)',
                    color: 'var(--surface-bg)',
                  }}
                >
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>

                <span
                  className="hidden font-mono text-[10px] tracking-[0.18em] uppercase sm:inline"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  DRAG TO ORBIT
                </span>
              </div>
            </div>
          </div>

          {/* Stage 1: Bottom-Right READ MORE Project Card */}
          <div className="pointer-events-none absolute right-16 bottom-6 z-20 hidden sm:right-20 sm:bottom-10 md:block">
            <ReadMoreDrawer
              ref={readMoreRef}
              onJumpToSpecs={() => scrollToProgress(0.95)}
            />
          </div>

          {/* Continuous Segmented Radial Telemetry Gauge (Bottom-Left -> Center -> Right) */}
          <div className="pointer-events-none absolute inset-0 z-20">
            <RadialTelemetryGauge
              ref={gaugeRef}
              percentage={98}
              label="OPTIMIZED"
              sublabel="46.5MB -> 883KB"
            />
          </div>

          {/* Stage 2 (70% -> 100%): Left-Aligned Technical Specs & Case Study */}
          <div className="pointer-events-none absolute right-14 bottom-4 left-4 z-20 md:top-1/2 md:right-auto md:bottom-auto md:left-8 md:w-[270px] md:-translate-y-1/2 lg:left-14 lg:w-[320px] xl:w-[350px]">
            <aside
              ref={specsRef}
              aria-label="Noir Sentinel Technical Specifications"
              className="pointer-events-none rounded-xl border border-[var(--glass-border)] bg-[var(--glass-bg)] p-3.5 backdrop-blur-md md:rounded-none md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
            >
              <div className="mb-1.5 flex items-center gap-2 md:mb-2.5">
                <span className="h-[1px] w-6 bg-[#0b0c0e]/60" aria-hidden="true" />
                <span
                  className="font-mono text-[9px] tracking-[0.22em] uppercase md:text-[10px]"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  BLUEPRINT TELEMETRY
                </span>
              </div>

              <h2
                className="text-lg leading-[1.08] font-bold tracking-[-0.02em] sm:text-2xl lg:text-4xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                CHASSIS ARCHITECTURE
              </h2>

              <p
                className="mt-1.5 hidden text-xs leading-relaxed md:block lg:text-sm"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Uniformly normalized from a raw 0.12-unit Meshy sculpt to a 2.40 m
                origin-grounded rig, preserving full metallicRoughness and normal
                micro-surface detail at sub-megabyte weight.
              </p>

              {/* Technical Spec Table (2-col compact on mobile, clean stacked list on desktop) */}
              <dl
                className="mt-2.5 grid grid-cols-2 gap-2 border-t pt-2.5 md:mt-5 md:grid-cols-1 md:gap-0 md:divide-y md:border-y md:pt-0"
                style={{ borderColor: 'var(--hud-border)' }}
              >
                {TECHNICAL_SPECS.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col gap-0.5 md:py-2"
                  >
                    <dt
                      className="font-mono text-[8px] tracking-[0.12em] md:text-[9px]"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {item.label}
                    </dt>
                    <dd
                      className="font-mono text-[10px] font-medium tabular-nums md:text-[11px]"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Runtime Normalization Verification Badge */}
              {boundsInfo && (
                <div
                  className="mt-2.5 flex items-center justify-between rounded-lg px-2.5 py-1.5 font-mono text-[9px] tabular-nums backdrop-blur-md md:mt-4 md:px-3 md:py-2 md:text-[10px]"
                  style={{
                    backgroundColor: 'var(--glass-bg)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <span>LIVE BOX3 RIG</span>
                  <span style={{ color: 'var(--ink-primary)' }}>
                    H {boundsInfo.normalizedHeight.toFixed(2)}m · Y [{boundsInfo.bottomY.toFixed(2)},{' '}
                    +{boundsInfo.topY.toFixed(2)}]
                  </span>
                </div>
              )}
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
