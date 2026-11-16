// Cinematic Film Grain & Vignette Shader

export const grainVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const grainFragmentShader = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uTime;
  uniform float uGrainIntensity;
  uniform float uVignetteIntensity;

  varying vec2 vUv;

  // High-frequency pseudo-random generator
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec4 sceneColor = texture2D(tDiffuse, vUv);

    // Film grain noise
    float noise = hash(vUv * 1500.0 + fract(sin(uTime * 34.123) * 43758.5453));
    float grain = (noise - 0.5) * uGrainIntensity;

    // Subtle natural vignette
    vec2 center = vUv - vec2(0.5);
    float vignette = 1.0 - dot(center, center) * uVignetteIntensity;
    vignette = clamp(vignette, 0.0, 1.0);

    vec3 finalColor = (sceneColor.rgb + grain) * vignette;

    gl_FragColor = vec4(finalColor, sceneColor.a);
  }
`;
