// Three.js Scene, Orthographic Camera, Custom GLSL Shaders, & Physics
import * as THREE from 'three';
import { bustVertexShader, bustFragmentShader } from '../shaders/bustShaders';
import { photoVertexShader, photoFragmentShader } from '../shaders/photoShader';
import { createDustParticles } from './dust';
import { PHOTO_BASE64 } from '../assets/photoBase64';

export class BustScene {
  public container: HTMLElement;
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.OrthographicCamera;

  // Materials & Meshes
  public bustMaterial!: THREE.ShaderMaterial;
  public bustPointsMesh!: THREE.Points;
  public photoMaterial!: THREE.ShaderMaterial;
  public photoMesh!: THREE.Mesh;
  public dustUpdate!: (time: number, dt: number) => void;

  // State
  public isLoaded = false;
  public isRevealed = false;
  public isRevealing = false;
  public isReversing = false;
  public progress = 0; // 0 to 1 during preloader
  public dissolve = 0; // 0 to 1 during reveal
  public sweepY = 10.0; // vertical light sweep position

  // Mouse & Spring Physics
  public mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  public headRotation = { x: 0, y: 0 };
  public torsoRotation = { x: 0, y: 0 };
  public headVel = { x: 0, y: 0 };
  public torsoVel = { x: 0, y: 0 };

  // Timing
  private clock = new THREE.Clock();
  private animFrameId = 0;
  private revealStartTime = 0;
  private readonly REVEAL_DURATION = 3.6; // 3.6 seconds as specified
  public onDissolveUpdate?: (progress: number) => void;

  constructor(container: HTMLElement) {
    this.container = container;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      powerPreference: 'high-performance',
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(this.renderer.domElement);

    // Scene
    this.scene = new THREE.Scene();

    // Orthographic Camera: calibrated so portrait is scaled ~12% larger than viewport height
    const width = container.clientWidth;
    const height = container.clientHeight;
    const aspect = width / height;

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -20, 20);
    this.camera.position.set(0, 0, 10);
    this.camera.lookAt(0, 0, 0);
    this.updateCameraViewport(width, height);

    // Event listeners
    window.addEventListener('resize', this.onResize);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('touchstart', this.onTouchMove, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', this.onTouchEnd, { passive: true });
  }

  public async init(pointCloudBuffer: Float32Array, pointCount: number) {
    // 1. Create Photo Texture & Plane
    const textureLoader = new THREE.TextureLoader();
    const photoTexture = await new Promise<THREE.Texture>((resolve) => {
      textureLoader.load(PHOTO_BASE64, (tex) => {
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        resolve(tex);
      });
    });

    // Photo plane geometry: calibrated exactly to match 1376x768 aspect and 6.3 height
    const photoGeo = new THREE.PlaneGeometry(6.3 * (1376 / 768), 6.3, 64, 64);
    this.photoMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: photoTexture },
        uDissolve: { value: 0.0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uTime: { value: 0 },
      },
      vertexShader: photoVertexShader,
      fragmentShader: photoFragmentShader,
      transparent: true,
      depthWrite: false,
    });
    this.photoMesh = new THREE.Mesh(photoGeo, this.photoMaterial);
    this.photoMesh.position.set(0, 0, -0.05); // Just behind the dots
    this.scene.add(this.photoMesh);

    // 2. Create Bust Point Cloud Geometry
    const bustGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(pointCount * 3);
    const normals = new Float32Array(pointCount * 3);
    const brightnesses = new Float32Array(pointCount);
    const randoms = new Float32Array(pointCount);

    for (let i = 0; i < pointCount; i++) {
      const srcIdx = i * 8;
      positions[i * 3 + 0] = pointCloudBuffer[srcIdx + 0];
      positions[i * 3 + 1] = pointCloudBuffer[srcIdx + 1];
      positions[i * 3 + 2] = pointCloudBuffer[srcIdx + 2];

      normals[i * 3 + 0] = pointCloudBuffer[srcIdx + 3];
      normals[i * 3 + 1] = pointCloudBuffer[srcIdx + 4];
      normals[i * 3 + 2] = pointCloudBuffer[srcIdx + 5];

      brightnesses[i] = pointCloudBuffer[srcIdx + 6];
      randoms[i] = pointCloudBuffer[srcIdx + 7];
    }

    bustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    bustGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    bustGeo.setAttribute('aBrightness', new THREE.BufferAttribute(brightnesses, 1));
    bustGeo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));

    // Deep crimson color rgb(0.64, 0.035, 0.055)
    this.bustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0.0 },
        uSweepY: { value: 10.0 },
        uDissolve: { value: 0.0 },
        uHeadRotation: { value: new THREE.Matrix3() },
        uTorsoRotation: { value: new THREE.Matrix3() },
        uLightPos: { value: new THREE.Vector3(0, 0, 3) },
        uCrimsonColor: { value: new THREE.Vector3(0.64, 0.035, 0.055) },
        uKeyLightDir: { value: new THREE.Vector3(-0.6, 0.8, 0.9).normalize() },
        uRimLightDir: { value: new THREE.Vector3(0.7, -0.2, -0.8).normalize() },
        uPhotoTexture: { value: photoTexture },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uPointSize: { value: 2.6 },
      },
      vertexShader: bustVertexShader,
      fragmentShader: bustFragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.bustPointsMesh = new THREE.Points(bustGeo, this.bustMaterial);
    this.scene.add(this.bustPointsMesh);

    // 3. Add ambient dust particles
    const dust = createDustParticles(650);
    this.dustUpdate = dust.update;
    this.scene.add(dust.mesh);

    this.isLoaded = true;
    this.startLoop();
  }

  // Preloader completion: erupt particles & vertical light sweep down torso
  public playAssemblyAnimation(onComplete?: () => void) {
    const startTime = performance.now();
    const duration = 1800; // 1.8s eruption & assembly

    const animateEruption = () => {
      const now = performance.now();
      const elapsed = (now - startTime) / duration;
      const t = Math.min(1.0, elapsed);

      this.progress = t;
      this.bustMaterial.uniforms.uProgress.value = t;

      if (t < 1.0) {
        requestAnimationFrame(animateEruption);
      } else {
        // Trigger vertical light sweep down torso: 3.5 down to -4.0
        this.playSweepAnimation(onComplete);
      }
    };

    requestAnimationFrame(animateEruption);
  }

  // Vertical light sweep down torso
  public playSweepAnimation(onComplete?: () => void) {
    const sweepStart = performance.now();
    const sweepDuration = 1200;

    const animateSweep = () => {
      const now = performance.now();
      const t = Math.min(1.0, (now - sweepStart) / sweepDuration);
      // Sweep from 3.6 to -4.0
      this.sweepY = THREE.MathUtils.lerp(3.6, -4.0, t);
      this.bustMaterial.uniforms.uSweepY.value = this.sweepY;

      if (t < 1.0) {
        requestAnimationFrame(animateSweep);
      } else {
        this.bustMaterial.uniforms.uSweepY.value = 10.0;
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(animateSweep);
  }

  // Trigger reveal sequence (3.6s top-to-bottom dissolve)
  public triggerReveal() {
    if (this.isRevealing || this.isReversing) return;
    this.isRevealing = true;
    this.revealStartTime = performance.now();

    const animate = () => {
      const now = performance.now();
      const elapsed = (now - this.revealStartTime) / 1000;
      const t = Math.min(1.0, elapsed / this.REVEAL_DURATION);

      // Smooth cubic ease in-out
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      this.dissolve = ease;

      this.bustMaterial.uniforms.uDissolve.value = ease;
      this.photoMaterial.uniforms.uDissolve.value = ease;

      if (this.onDissolveUpdate) this.onDissolveUpdate(ease);

      if (t < 1.0) {
        requestAnimationFrame(animate);
      } else {
        this.isRevealing = false;
        this.isRevealed = true;
      }
    };

    requestAnimationFrame(animate);
  }

  // Trigger reverse dissolve back to dots
  public triggerReverse() {
    if (this.isRevealing || this.isReversing) return;
    this.isReversing = true;
    this.revealStartTime = performance.now();

    const animate = () => {
      const now = performance.now();
      const elapsed = (now - this.revealStartTime) / 1000;
      const t = Math.min(1.0, elapsed / (this.REVEAL_DURATION * 0.8)); // slightly snappier reverse

      // Smooth ease
      const ease = 1.0 - (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      this.dissolve = ease;

      this.bustMaterial.uniforms.uDissolve.value = ease;
      this.photoMaterial.uniforms.uDissolve.value = ease;

      if (this.onDissolveUpdate) this.onDissolveUpdate(ease);

      if (t < 1.0) {
        requestAnimationFrame(animate);
      } else {
        this.isReversing = false;
        this.isRevealed = false;
      }
    };

    requestAnimationFrame(animate);
  }

  private updateCameraViewport(width: number, height: number) {
    const aspect = width / height;
    let viewWidth: number;
    let viewHeight: number;
    let yOffset = 0;

    if (aspect < 0.75) {
      // Tall portrait smartphone (aspect < 0.75, e.g. 9:16 or 9:19.5)
      // Bust shoulder span is ~5.6. Frame with 6.4 width so full bust is visible with margins!
      viewWidth = 6.4;
      viewHeight = viewWidth / aspect;
      yOffset = -0.15; // Centered between top header & bottom action button
    } else if (aspect < 1.15) {
      // Tablets / foldable screens in portrait or square (e.g. iPad <= 820px)
      viewWidth = 6.8;
      viewHeight = viewWidth / aspect;
      yOffset = -0.08;
    } else {
      // Desktop / Landscape
      viewHeight = 5.625;
      viewWidth = viewHeight * aspect;
      yOffset = 0;
    }

    this.camera.left = -viewWidth / 2;
    this.camera.right = viewWidth / 2;
    this.camera.top = viewHeight / 2 + yOffset;
    this.camera.bottom = -viewHeight / 2 + yOffset;
    this.camera.updateProjectionMatrix();
  }

  private onMouseMove = (e: MouseEvent) => {
    // Normalized device coordinates (-1 to 1)
    this.mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private onTouchMove = (e: TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('#project-modal, #resume-modal, #contact-modal, header, nav, button, a')) {
      return;
    }
    if (e.touches.length > 0) {
      this.mouse.targetX = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
      this.mouse.targetY = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
  };

  private onTouchEnd = () => {
    // Gently ease back to neutral alignment on touch release
    this.mouse.targetX = 0;
    this.mouse.targetY = 0;
  };

  private onResize = () => {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));

    this.updateCameraViewport(width, height);

    if (this.bustMaterial) {
      this.bustMaterial.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    }
    if (this.photoMaterial) {
      this.photoMaterial.uniforms.uResolution.value.set(width, height);
    }
  };

  // Physics simulation: Spring damping for head and shoulders
  private updatePhysics(dt: number) {
    if (!this.bustMaterial) return;

    // In revealed state or during reveal, cursor tracking freezes completely and eases to 0
    let targetHeadY = 0;
    let targetHeadX = 0;
    let targetTorsoY = 0;
    let targetTorsoX = 0;

    if (!this.isRevealed && !this.isRevealing) {
      // 30 degrees maximum head pivot: 30° = 0.5235 radians
      const maxPivot = 0.5235;
      targetHeadY = this.mouse.targetX * maxPivot;
      targetHeadX = -this.mouse.targetY * (maxPivot * 0.6);

      // Torso exhibits damped follow-through (~35% of head rotation)
      targetTorsoY = targetHeadY * 0.35;
      targetTorsoX = targetHeadX * 0.25;
    }

    // Spring damping for head
    const spring = 8.5;
    const damp = 0.82;

    const axHead = (targetHeadX - this.headRotation.x) * spring;
    const ayHead = (targetHeadY - this.headRotation.y) * spring;
    this.headVel.x = (this.headVel.x + axHead * dt) * damp;
    this.headVel.y = (this.headVel.y + ayHead * dt) * damp;
    this.headRotation.x += this.headVel.x * dt;
    this.headRotation.y += this.headVel.y * dt;

    // Torso spring damping (heavier, more inertia)
    const torsoSpring = 4.5;
    const torsoDamp = 0.78;
    const axTorso = (targetTorsoX - this.torsoRotation.x) * torsoSpring;
    const ayTorso = (targetTorsoY - this.torsoRotation.y) * torsoSpring;
    this.torsoVel.x = (this.torsoVel.x + axTorso * dt) * torsoDamp;
    this.torsoVel.y = (this.torsoVel.y + ayTorso * dt) * torsoDamp;
    this.torsoRotation.x += this.torsoVel.x * dt;
    this.torsoRotation.y += this.torsoVel.y * dt;

    // Build rotation matrices
    const eulerHead = new THREE.Euler(this.headRotation.x, this.headRotation.y, 0, 'YXZ');
    const matHead = new THREE.Matrix4().makeRotationFromEuler(eulerHead);
    const mat3Head = new THREE.Matrix3().setFromMatrix4(matHead);

    const eulerTorso = new THREE.Euler(this.torsoRotation.x, this.torsoRotation.y, 0, 'YXZ');
    const matTorso = new THREE.Matrix4().makeRotationFromEuler(eulerTorso);
    const mat3Torso = new THREE.Matrix3().setFromMatrix4(matTorso);

    this.bustMaterial.uniforms.uHeadRotation.value.copy(mat3Head);
    this.bustMaterial.uniforms.uTorsoRotation.value.copy(mat3Torso);

    // Update cursor point light in world space
    const lightX = this.mouse.targetX * (this.camera.right * 0.7);
    const lightY = this.mouse.targetY * (this.camera.top * 0.7);
    this.bustMaterial.uniforms.uLightPos.value.set(lightX, lightY, 2.0);
  }

  private startLoop() {
    const loop = () => {
      this.animFrameId = requestAnimationFrame(loop);
      const dt = Math.min(this.clock.getDelta(), 0.05);
      const time = this.clock.getElapsedTime();

      // Update uniforms
      if (this.bustMaterial) {
        this.bustMaterial.uniforms.uTime.value = time;
      }
      if (this.photoMaterial) {
        this.photoMaterial.uniforms.uTime.value = time;
      }

      this.updatePhysics(dt);

      if (this.dustUpdate) {
        this.dustUpdate(time, dt);
      }

      this.renderer.render(this.scene, this.camera);
    };

    loop();
  }

  public destroy() {
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchstart', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('touchcancel', this.onTouchEnd);
    this.renderer.dispose();
  }
}
