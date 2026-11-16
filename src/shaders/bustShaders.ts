// Custom GLSL Shaders for the 3D Bust Point Cloud (Polished Luminous Crimson)

export const bustVertexShader = /* glsl */ `
  attribute float aBrightness;
  attribute float aRandom;

  uniform float uTime;
  uniform float uProgress;       // 0.0 to 1.0 (Preloader eruption & assembly)
  uniform float uSweepY;          // Vertical sweep position down torso
  uniform float uDissolve;        // 0.0 to 1.0 (Reveal dissolve sequence)
  uniform mat3 uHeadRotation;    // Dampened head pivot
  uniform mat3 uTorsoRotation;   // Shoulder follow-through
  uniform vec3 uLightPos;        // Cursor point light
  uniform float uPixelRatio;
  uniform float uPointSize;

  varying float vBrightness;
  varying float vSweepGlow;
  varying float vDissolveFactor;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec2 vPhotoUv;
  varying float vRandom;

  void main() {
    vRandom = aRandom;
    vec3 basePos = position;

    // Idle sinusoidal breathing drift
    float idleBreath = sin(uTime * 1.4 + basePos.y * 0.5) * 0.016;
    float idleSway = sin(uTime * 0.8) * 0.01;
    basePos.y += idleBreath;
    basePos.x += idleSway;

    // Blend head vs torso rotation:
    // Head is upper region (y > 0.3), Torso is lower region (y < 0.1)
    float neckBlend = smoothstep(-0.25, 0.55, basePos.y);
    mat3 currentHeadRot = uHeadRotation;
    mat3 currentTorsoRot = uTorsoRotation;

    vec3 headPivotedPos = currentHeadRot * basePos;
    vec3 torsoPivotedPos = currentTorsoRot * basePos;
    vec3 animatedPos = mix(torsoPivotedPos, headPivotedPos, neckBlend);

    vec3 headRotNorm = currentHeadRot * normal;
    vec3 torsoRotNorm = currentTorsoRot * normal;
    vNormal = normalize(mix(torsoRotNorm, headRotNorm, neckBlend));

    // Preloader Eruption & Assembly Animation (uProgress: 0.0 -> 1.0)
    if (uProgress < 1.0) {
      float easeProg = smoothstep(0.0, 1.0, uProgress);
      float ringAngle = aRandom * 6.2831853 + uTime * 2.5;
      float ringRadius = 0.85 + sin(aRandom * 12.0 + uTime * 4.0) * 0.15;
      vec3 ringPos = vec3(cos(ringAngle) * ringRadius, sin(ringAngle) * ringRadius, (aRandom - 0.5) * 0.4);
      
      float eruptionDelay = aRandom * 0.35;
      float pT = clamp((easeProg - eruptionDelay) / (1.0 - eruptionDelay + 0.001), 0.0, 1.0);
      float eruptionCurve = sin(pT * 3.14159265);
      vec3 blastDir = normalize(basePos + vec3((aRandom - 0.5) * 2.0, (aRandom - 0.5) * 2.0, aRandom * 3.0));
      
      animatedPos = mix(ringPos, animatedPos, smoothstep(0.0, 1.0, pT)) + blastDir * eruptionCurve * 0.65;
    }

    // Reveal Dissolve Transformation:
    float sweepThreshold = mix(3.5, -3.5, uDissolve);
    float sweepDist = animatedPos.y - sweepThreshold;
    float flattenFactor = smoothstep(0.0, 0.8, sweepDist) * uDissolve;
    animatedPos.z = mix(animatedPos.z, 0.0, flattenFactor);
    animatedPos.x = mix(animatedPos.x, basePos.x, uDissolve);
    animatedPos.y = mix(animatedPos.y, basePos.y, uDissolve);

    vDissolveFactor = flattenFactor;

    // Photo UV mapping calibrated over photo coordinates
    vPhotoUv = vec2(
      (basePos.x / 6.3) + 0.505,
      (basePos.y / 6.3) + 0.495
    );

    // Vertical light sweep glow
    float sweepDistCurrent = abs(animatedPos.y - uSweepY);
    vSweepGlow = smoothstep(0.7, 0.0, sweepDistCurrent);

    vBrightness = aBrightness;
    vWorldPos = animatedPos;

    vec4 mvPosition = modelViewMatrix * vec4(animatedPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Variable radii based on brightness and random jitter
    float baseSize = uPointSize * (0.8 + aBrightness * 0.45 + aRandom * 0.3);
    baseSize += vSweepGlow * 1.8;
    baseSize *= (1.0 - flattenFactor * 0.85);

    gl_PointSize = max(1.0, baseSize * uPixelRatio);
  }
`;

export const bustFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCrimsonColor;     // rgb(0.64, 0.035, 0.055)
  uniform vec3 uKeyLightDir;      // Directional key light
  uniform vec3 uRimLightDir;      // Rim light direction
  uniform vec3 uLightPos;         // Cursor point light
  uniform sampler2D uPhotoTexture;
  uniform float uDissolve;

  varying float vBrightness;
  varying float vSweepGlow;
  varying float vDissolveFactor;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec2 vPhotoUv;
  varying float vRandom;

  void main() {
    // Soft circular point shape
    vec2 coord = gl_PointCoord - vec2(0.5);
    float distSq = dot(coord, coord);
    if (distSq > 0.25) discard;

    float r = sqrt(distSq) * 2.0;
    float softEdge = smoothstep(1.0, 0.15, r);

    // Normal & Lighting
    vec3 N = normalize(vNormal);
    vec3 LKey = normalize(uKeyLightDir);
    vec3 LRim = normalize(uRimLightDir);

    float diffKey = max(0.0, dot(N, LKey));
    float diffRim = pow(max(0.0, dot(N, LRim)), 2.2);

    // Cursor point light
    vec3 toLight = uLightPos - vWorldPos;
    float distToLight = length(toLight);
    float cursorAttenuation = 1.0 / (1.0 + distToLight * distToLight * 1.0);
    float cursorDiff = max(0.0, dot(N, normalize(toLight))) * cursorAttenuation * 1.8;

    // Front-facing attenuation
    float facing = clamp(N.z * 0.8 + 0.2, 0.1, 1.0);

    // Clay tone modulation
    float lumMod = 0.45 + vBrightness * 0.85 + diffKey * 0.4 + diffRim * 0.35 + cursorDiff * 0.45;

    // Deep crimson palette rgb(0.64, 0.035, 0.055)
    vec3 crimson = uCrimsonColor * lumMod;
    crimson += vec3(0.35, 0.08, 0.12) * vSweepGlow * 1.8;
    crimson += vec3(0.22, 0.03, 0.05) * (diffRim * 0.6);

    // In reveal mode, dots flatten and sample respective RGB values from photo.png:
    if (vDissolveFactor > 0.01) {
      vec4 photoColor = texture2D(uPhotoTexture, vPhotoUv);
      crimson = mix(crimson, photoColor.rgb, smoothstep(0.0, 0.6, vDissolveFactor));
    }

    // Alpha calibrated for additive blending with ~78,000 points
    float alpha = softEdge * facing * (0.35 + vBrightness * 0.35 + vSweepGlow * 0.4);
    alpha *= (1.0 - smoothstep(0.1, 0.95, vDissolveFactor));

    gl_FragColor = vec4(crimson, alpha);
  }
`;
