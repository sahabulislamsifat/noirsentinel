export const iridescentSphereVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uReducedMotion;

  varying vec3 vNormalView;
  varying vec3 vViewPosition;
  varying vec3 vObjPos;

  void main() {
    float motion = 1.0 - uReducedMotion;
    float wave =
      sin(position.x * 3.1 + uTime * 1.4) * 0.022 +
      cos(position.y * 3.7 - uTime * 1.1) * 0.022 +
      sin(position.z * 2.9 + uTime * 1.7) * 0.018;

    vec3 displaced = position + normal * (wave * motion);
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);

    vNormalView = normalize(normalMatrix * normal);
    vViewPosition = -mvPosition.xyz;
    vObjPos = position;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const iridescentSphereFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uReducedMotion;

  varying vec3 vNormalView;
  varying vec3 vViewPosition;
  varying vec3 vObjPos;

  // Cosine spectral thin-film palette
  vec3 thinFilmPalette(float t) {
    vec3 a = vec3(0.55, 0.58, 0.66);
    vec3 b = vec3(0.38, 0.42, 0.48);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.05, 0.20, 0.36);
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPosition);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    // Schlick Fresnel rim
    float fresnel = pow(1.0 - ndotv, 2.75);

    // Subtle glassmorphic internal refraction shimmer
    float angleShift = dot(N.xy, vec2(0.7, -0.7)) * 0.35 + vObjPos.y * 0.45;
    float timeShift = uTime * 0.14 * (1.0 - uReducedMotion);
    vec3 iridescent = thinFilmPalette(fresnel * 1.15 + angleShift + timeShift);

    // Dual studio specular highlights for glass orb depth
    vec3 L1 = normalize(vec3(0.65, 0.85, 0.75));
    vec3 H1 = normalize(L1 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 42.0);

    vec3 L2 = normalize(vec3(-0.8, -0.35, 0.5));
    vec3 H2 = normalize(L2 + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 18.0) * 0.35;

    // Smoked obsidian core transitioning toward bright edge energy as loading completes
    vec3 coreColor = vec3(0.035, 0.04, 0.055);
    float loadGlow = 0.75 + 0.25 * clamp(uProgress, 0.0, 1.0);
    vec3 color = mix(coreColor, iridescent * loadGlow, clamp(fresnel * 1.1, 0.0, 1.0));
    color += vec3(0.88, 0.94, 1.0) * spec1 * 0.85;
    color += vec3(0.32, 0.72, 0.98) * spec2;

    float alpha = clamp(0.28 + fresnel * 0.72 + spec1 * 0.4, 0.0, 0.98);
    gl_FragColor = vec4(color, alpha);
  }
`;
