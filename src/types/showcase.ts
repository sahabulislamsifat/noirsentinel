export interface ScrollChoreographyState {
  /** Normalized scroll progress across the 250vh pinned timeline (0 -> 1). */
  progress: number;
  /** PBR dimming factor during scroll 0% -> 40% (0 = full lit hero, 1 = dimmed transition). */
  pbrDim: number;
  /** Wireframe / blueprint transition mix during scroll 40% -> 70% (0 = PBR, 1 = Blueprint). */
  blueprintMix: number;
  /** Polarity inversion progress during scroll 40% -> 70% (0 = #050505, 1 = #FAFAFA). */
  polarity: number;
}

export interface ViewerControlsState {
  wireframeOverride: boolean;
  rimLightingEnabled: boolean;
  isFullscreen: boolean;
  resetSignal: number;
}

export interface NormalizedBoundsInfo {
  rawHeight: number;
  uniformScale: number;
  normalizedHeight: number;
  bottomY: number;
  topY: number;
}
