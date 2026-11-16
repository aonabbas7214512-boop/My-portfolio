import * as THREE from 'three';

export function createDustParticles(count = 700): {
  mesh: THREE.Points;
  update: (time: number, dt: number) => void;
} {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 12.0;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10.0;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8.0;

    speeds[i] = 0.08 + Math.random() * 0.16;
    phases[i] = Math.random() * Math.PI * 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const dustMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0.85, 0.2, 0.22) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        float d = length(p.xy);
        vAlpha = smoothstep(6.0, 1.0, d) * 0.45;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = max(1.5, 3.5 * (1.0 / -mvPosition.z));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vAlpha;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        if (dot(coord, coord) > 0.25) discard;
        float alpha = smoothstep(0.5, 0.0, length(coord)) * vAlpha;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new THREE.Points(geometry, dustMaterial);

  const update = (time: number, dt: number) => {
    dustMaterial.uniforms.uTime.value = time;
    const pos = geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      pos[idx + 1] += speeds[i] * dt;
      pos[idx + 0] += Math.sin(time * 0.5 + phases[i]) * 0.003;
      pos[idx + 2] += Math.cos(time * 0.4 + phases[i]) * 0.003;

      if (pos[idx + 1] > 5.5) {
        pos[idx + 1] = -5.5;
        pos[idx + 0] = (Math.random() - 0.5) * 12.0;
      }
    }
    geometry.attributes.position.needsUpdate = true;
  };

  return { mesh, update };
}
