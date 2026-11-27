'use client';

import { Box, Maximize2, Minimize2, RotateCcw, Sparkles } from 'lucide-react';

interface FloatingToolbarProps {
  wireframeOverride: boolean;
  rimLightingEnabled: boolean;
  isFullscreen: boolean;
  onResetCamera: () => void;
  onToggleWireframe: () => void;
  onToggleRimLighting: () => void;
  onToggleFullscreen: () => void;
}

export function FloatingToolbar({
  wireframeOverride,
  rimLightingEnabled,
  isFullscreen,
  onResetCamera,
  onToggleWireframe,
  onToggleRimLighting,
  onToggleFullscreen,
}: FloatingToolbarProps) {
  const buttons = [
    {
      id: 'reset-camera',
      label: 'Reset Camera',
      icon: RotateCcw,
      active: false,
      onClick: onResetCamera,
    },
    {
      id: 'toggle-wireframe',
      label: wireframeOverride ? 'PBR Surface' : 'Wireframe Blueprint',
      icon: Box,
      active: wireframeOverride,
      onClick: onToggleWireframe,
    },
    {
      id: 'toggle-rim',
      label: rimLightingEnabled ? 'Rim Light: On' : 'Rim Light: Off',
      icon: Sparkles,
      active: rimLightingEnabled,
      onClick: onToggleRimLighting,
    },
    {
      id: 'toggle-fullscreen',
      label: isFullscreen ? 'Exit Fullscreen' : 'Fullscreen',
      icon: isFullscreen ? Minimize2 : Maximize2,
      active: isFullscreen,
      onClick: onToggleFullscreen,
    },
  ];

  return (
    <nav
      aria-label="3D Viewport Controls"
      className="pointer-events-auto fixed top-1/2 right-3 z-30 flex -translate-y-1/2 flex-col gap-1.5 rounded-2xl p-1.5 backdrop-blur-xl transition-colors duration-150 sm:right-6"
      style={{
        backgroundColor: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
      }}
    >
      {buttons.map(({ id, label, icon: Icon, active, onClick }) => (
        <button
          key={id}
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={id === 'reset-camera' ? undefined : active}
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
          style={{
            color: 'var(--ink-primary)',
            backgroundColor: active ? 'var(--glass-hover)' : 'transparent',
            border: active ? '1px solid var(--hud-border)' : '1px solid transparent',
          }}
        >
          <Icon className="h-4 w-4 transition-transform duration-150 group-hover:scale-110" />

          {/* Active indicator dot */}
          {active && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#38bdf8]"
            />
          )}

          {/* Left-side hover tooltip */}
          <span
            role="tooltip"
            className="pointer-events-none absolute right-full mr-3 hidden rounded-md px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] whitespace-nowrap uppercase opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
            style={{
              backgroundColor: 'var(--hud-bg)',
              border: '1px solid var(--hud-border)',
              color: 'var(--ink-primary)',
            }}
          >
            {label}
          </span>
        </button>
      ))}
    </nav>
  );
}
