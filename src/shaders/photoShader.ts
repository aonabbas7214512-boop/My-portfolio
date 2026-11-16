// Custom GLSL Shader for Photo Unmasking with Expanding Hexagonal/Circular Grid Mask

export const photoVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const photoFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uDissolve;       // 0.0 to 1.0
  uniform vec2 uResolution;
  uniform float uTime;

  varying vec2 vUv;

  // Hexagonal grid distance
  float hexDist(vec2 p) {
    p = abs(p);
    float c = dot(p, normalize(vec2(1.0, 1.7320508)));
    c = max(c, p.x);
    return c;
  }

  void main() {
    vec4 texColor = texture2D(uTexture, vUv);

    if (uDissolve <= 0.001) {
      discard;
    }

    // Isolate subject from black background with clean alpha edge (preserving hairline & collar)
    float maxColor = max(texColor.r, max(texColor.g, texColor.b));
    float subjectAlpha = smoothstep(0.04, 0.12, maxColor);

    // Top-to-bottom sweep threshold (matching 3D bust dots)
    // vUv.y ranges from 0.0 (bottom) to 1.0 (top)
    float sweepThreshold = 1.0 - uDissolve; // 1.0 down to 0.0

    // Progressive unmasking wave
    float distAboveSweep = vUv.y - sweepThreshold;

    if (distAboveSweep < -0.05) {
      discard;
    }

    // Hexagonal / circular grid cell coordinates
    vec2 aspectScale = vec2(uResolution.x / uResolution.y, 1.0);
    vec2 gridCoord = vUv * vec2(110.0, 110.0 / 1.791) * 0.9;
    vec2 cellId = floor(gridCoord);
    vec2 cellLocal = fract(gridCoord) - 0.5;

    // Radius dilation based on how far above the sweep line we are
    float dilationProgress = clamp((distAboveSweep + 0.05) * 4.5, 0.0, 1.0);
    // At uDissolve == 1.0, everything is fully dilated (seamless opacity)
    dilationProgress = mix(dilationProgress, 1.0, smoothstep(0.7, 1.0, uDissolve));

    float cellRadius = hexDist(cellLocal * 1.8);
    // Aperture opens up to 1.2 so cells seamlessly overlap
    float aperture = smoothstep(0.0, 1.0, dilationProgress) * 1.35;
    float mask = smoothstep(aperture, aperture - 0.18, cellRadius);

    float finalAlpha = subjectAlpha * mask * smoothstep(0.0, 0.1, uDissolve);

    // Subtle edge highlight along the sweep line
    float edgeHighlight = smoothstep(0.06, 0.0, abs(distAboveSweep)) * (1.0 - uDissolve * 0.5);
    vec3 outColor = texColor.rgb + vec3(0.64, 0.035, 0.055) * edgeHighlight * 0.8;

    gl_FragColor = vec4(outColor, finalAlpha);
  }
`;
