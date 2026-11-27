'use client';

import { forwardRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';

interface ReadMoreDrawerProps {
  onJumpToSpecs: () => void;
}

export const ReadMoreDrawer = forwardRef<HTMLDivElement, ReadMoreDrawerProps>(
  function ReadMoreDrawer({ onJumpToSpecs }, ref) {
    const [expanded, setExpanded] = useState(false);

    return (
      <div ref={ref} className="pointer-events-auto relative flex flex-col items-end">
        {expanded && (
          <div
            role="dialog"
            aria-label="Noir Sentinel Asset Dossier"
            className="mb-3 w-[280px] rounded-xl p-4 backdrop-blur-xl sm:w-[320px]"
            style={{
              backgroundColor: 'var(--hud-bg)',
              border: '1px solid var(--hud-border)',
              color: 'var(--ink-primary)',
            }}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase opacity-70">
                ASSET DOSSIER
              </span>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close dossier"
                className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[#38bdf8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-xs leading-relaxed opacity-85">
              Generated from a 46.5 MB Meshy sculpt and compressed into an 883 KB
              Draco + WebP runtime asset. Normalized from 0.12 raw units to a
              2.40 m hero rig anchored at y = -1.20.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3 font-mono text-[10px]" style={{ borderColor: 'var(--glass-border)' }}>
              <div>
                <div className="opacity-55">TRIANGLES</div>
                <div className="mt-0.5 font-medium tabular-nums">200,370</div>
              </div>
              <div>
                <div className="opacity-55">TEXTURES</div>
                <div className="mt-0.5 font-medium">3× WebP PBR</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onJumpToSpecs();
              }}
              className="mt-3 flex w-full items-center justify-between rounded-lg px-3 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors"
              style={{
                backgroundColor: 'var(--glass-hover)',
                border: '1px solid var(--glass-border)',
              }}
            >
              <span>Inspect Blueprint</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div
          className="w-[240px] rounded-xl p-3.5 backdrop-blur-xl sm:w-[264px] sm:p-4"
          style={{
            backgroundColor: 'var(--glass-bg)',
            border: '1px solid var(--glass-border)',
            color: 'var(--ink-primary)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.2em] opacity-65">
              PIPELINE // GLB
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-xs leading-relaxed opacity-80">
            Draco-compressed character twin with intact WebP PBR baseColor,
            metallicRoughness, and normal maps.
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] uppercase transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: 'var(--surface-bg)',
              }}
            >
              <span>{expanded ? 'CLOSE' : 'READ MORE'}</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onJumpToSpecs}
              className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-65 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[#38bdf8]"
            >
              SPECS
            </button>
          </div>
        </div>
      </div>
    );
  },
);
