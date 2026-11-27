'use client';

import { ArrowDownRight, Compass, Layers } from 'lucide-react';

interface ChamferedHudProps {
  onJumpStage1: () => void;
  onJumpStage2: () => void;
  onToggleBlueprint: () => void;
  wireframeActive: boolean;
}

export function ChamferedHud({
  onJumpStage1,
  onJumpStage2,
  onToggleBlueprint,
  wireframeActive,
}: ChamferedHudProps) {
  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-40 select-none"
      aria-label="Noir Sentinel Top Navigation HUD"
    >
      <div className="relative mx-auto w-full max-w-[1920px]">
        {/* Desktop Chamfered Bezel SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 76"
          preserveAspectRatio="none"
          className="pointer-events-none hidden h-[74px] w-full sm:block"
        >
          <polygon
            points="0,0 1440,0 1440,42 976,42 936,70 504,70 464,42 0,42"
            style={{ fill: 'var(--hud-bg)' }}
            className="backdrop-blur-md transition-colors duration-75"
          />
          <polyline
            points="0,42 464,42 504,70 936,70 976,42 1440,42"
            fill="none"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
            style={{ stroke: 'var(--hud-border)' }}
          />
          <line
            x1="540"
            y1="65"
            x2="900"
            y2="65"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            style={{ stroke: 'var(--hud-border)', opacity: 0.45 }}
          />
          <g style={{ stroke: 'var(--hud-bracket)' }} strokeWidth="2" fill="none">
            <polyline points="14,22 14,10 26,10" vectorEffect="non-scaling-stroke" />
            <polyline points="1414,10 1426,10 1426,22" vectorEffect="non-scaling-stroke" />
            <polyline points="482,53 498,64 516,64" vectorEffect="non-scaling-stroke" />
            <polyline points="924,64 942,64 958,53" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        {/* Mobile Chamfered Bezel SVG (wider proportional notch for 390px viewports) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 390 64"
          preserveAspectRatio="none"
          className="pointer-events-none block h-[62px] w-full sm:hidden"
        >
          <polygon
            points="0,0 390,0 390,38 308,38 286,60 104,60 82,38 0,38"
            style={{ fill: 'var(--hud-bg)' }}
            className="backdrop-blur-md transition-colors duration-75"
          />
          <polyline
            points="0,38 82,38 104,60 286,60 308,38 390,38"
            fill="none"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
            style={{ stroke: 'var(--hud-border)' }}
          />
          <g style={{ stroke: 'var(--hud-bracket)' }} strokeWidth="1.75" fill="none">
            <polyline points="10,18 10,8 20,8" vectorEffect="non-scaling-stroke" />
            <polyline points="370,8 380,8 380,18" vectorEffect="non-scaling-stroke" />
            <polyline points="92,47 104,56 118,56" vectorEffect="non-scaling-stroke" />
            <polyline points="272,56 286,56 298,47" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        {/* Interactive HUD Layer Positioned Inside the Bezel */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[38px] items-center justify-between px-4 sm:h-[42px] sm:px-8">
          {/* Left Utility Controls */}
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onJumpStage1}
              className="group flex items-center gap-2 rounded-sm px-1.5 py-1 text-left transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
              style={{ color: 'var(--ink-primary)' }}
              title="Return to Stage 1 Hero"
              aria-label="Return to Stage 1 Hero"
            >
              <Compass className="h-3.5 w-3.5 shrink-0 opacity-85" />
              <span className="hidden font-mono text-[11px] tracking-[0.18em] uppercase md:inline">
                TWIN // 01
              </span>
            </button>
            <span
              aria-hidden="true"
              className="hidden h-3 w-[1px] lg:inline-block"
              style={{ backgroundColor: 'var(--hud-border)' }}
            />
            <span
              className="hidden font-mono text-[10px] tracking-[0.16em] tabular-nums lg:inline"
              style={{ color: 'var(--ink-secondary)' }}
            >
              SCALE 2.40M
            </span>
          </div>

          {/* Right Utility Controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={onToggleBlueprint}
              aria-pressed={wireframeActive}
              className="flex items-center gap-1.5 rounded-sm px-1.5 py-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
              style={{ color: 'var(--ink-primary)' }}
              title="Toggle Wireframe Blueprint"
              aria-label="Toggle Wireframe Blueprint"
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden font-mono text-[11px] tracking-[0.18em] uppercase md:inline">
                MESH
              </span>
            </button>
            <span
              aria-hidden="true"
              className="h-3 w-[1px]"
              style={{ backgroundColor: 'var(--hud-border)' }}
            />
            <button
              type="button"
              onClick={onJumpStage2}
              className="flex items-center gap-1.5 rounded-sm px-1.5 py-1 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
              style={{ color: 'var(--ink-primary)' }}
              title="Jump to Blueprint & Technical Specs"
              aria-label="Jump to Blueprint and Technical Specs"
            >
              <span className="hidden font-mono text-[11px] tracking-[0.18em] uppercase sm:inline">
                SPECS
              </span>
              <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Centered Wide Display Logo in Chamfered Notch */}
        <div className="pointer-events-auto absolute top-0 left-1/2 flex h-[58px] -translate-x-1/2 items-center justify-center sm:h-[68px]">
          <button
            type="button"
            onClick={onJumpStage1}
            className="px-3 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
            style={{ color: 'var(--ink-primary)' }}
            aria-label="Noir Sentinel Home"
          >
            <span className="font-display block text-[10px] font-bold tracking-[0.22em] whitespace-nowrap uppercase sm:text-sm sm:tracking-[0.34em]">
              NOIR SENTINEL
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
