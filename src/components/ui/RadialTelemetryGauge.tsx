'use client';

import { forwardRef, useMemo } from 'react';

interface RadialTelemetryGaugeProps {
  percentage?: number;
  label?: string;
  sublabel?: string;
}

const TOTAL_SEGMENTS = 40;
const RADIUS = 58;
const CENTER = 80;

export const RadialTelemetryGauge = forwardRef<HTMLDivElement, RadialTelemetryGaugeProps>(
  function RadialTelemetryGauge(
    { percentage = 98, label = 'OPTIMIZED', sublabel = '46.5MB -> 883KB' },
    ref,
  ) {
    const activeCount = Math.round((percentage / 100) * TOTAL_SEGMENTS);

    const segments = useMemo(() => {
      return Array.from({ length: TOTAL_SEGMENTS }, (_, index) => {
        const angleDeg = -90 + (index / TOTAL_SEGMENTS) * 360;
        const angleRad = (angleDeg * Math.PI) / 180;
        const innerR = RADIUS - 7;
        const outerR = RADIUS + 5;
        const x1 = CENTER + Math.cos(angleRad) * innerR;
        const y1 = CENTER + Math.sin(angleRad) * innerR;
        const x2 = CENTER + Math.cos(angleRad) * outerR;
        const y2 = CENTER + Math.sin(angleRad) * outerR;
        const isActive = index < activeCount;
        return { x1, y1, x2, y2, isActive, index };
      });
    }, [activeCount]);

    return (
      <div
        ref={ref}
        className="pointer-events-none absolute top-0 left-0 inline-block w-fit select-none will-change-transform"
        aria-label={`${percentage}% asset telemetry optimization`}
      >
        <div
          className="relative flex h-32 w-32 items-center justify-center rounded-full backdrop-blur-md sm:h-36 sm:w-36"
          style={{
            backgroundColor: 'var(--glass-bg)',
            border: '1px solid var(--glass-border)',
          }}
        >
          <svg
            viewBox="0 0 160 160"
            className="h-full w-full"
            aria-hidden="true"
          >
            {/* Outer Precision Hairline */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={72}
              fill="none"
              strokeWidth="0.75"
              strokeDasharray="2 6"
              style={{ stroke: 'var(--hud-border)', opacity: 0.7 }}
            />

            {/* Segmented Radial Progress Ticks */}
            {segments.map((seg) => (
              <line
                key={seg.index}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                strokeWidth="2.5"
                strokeLinecap="butt"
                style={{
                  stroke: seg.isActive ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  opacity: seg.isActive ? 0.95 : 0.2,
                }}
              />
            ))}

            {/* Inner Reticle Circle */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={43}
              fill="none"
              strokeWidth="0.85"
              style={{ stroke: 'var(--hud-border)', opacity: 0.55 }}
            />
          </svg>

          {/* Center Telemetry Metric Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-[28px]"
              style={{ color: 'var(--ink-primary)' }}
            >
              {percentage}
              <span className="text-sm font-normal opacity-60">%</span>
            </span>
            <span
              className="mt-0.5 font-mono text-[8px] tracking-[0.22em] uppercase"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {label}
            </span>
            <span
              className="hidden font-mono text-[7px] tracking-[0.1em] sm:block"
              style={{ color: 'var(--ink-muted)' }}
            >
              {sublabel}
            </span>
          </div>
        </div>
      </div>
    );
  },
);
