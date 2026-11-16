// Main Entry Point: WebGL Point Cloud Portfolio for Syed Aon Abbas
import './style.css';
import { loadOrComputeBustPointCloud } from './pipeline/geometryPipeline';
import { BustScene } from './scene/bustScene';
import { Preloader } from './ui/preloader';
import { ProjectModal } from './ui/projectModal';
import { ResumeModal } from './ui/resumeModal';
import { initContactModal } from './ui/contactModal';
import { HUD } from './ui/hud';

// Audio Synthesizer (Zero-asset Web Audio API for futuristic tactile feedback)
class AudioFX {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public playEruption() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.85);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public playSweep() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.9);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    } catch {
      // Audio fallback
    }
  }
}

const audioFX = new AudioFX();

async function bootstrap() {
  console.log('🚀 Initializing Syed Aon Abbas WebGL Portfolio...');

  // 1. Initialize Preloader with circular dark red ring
  const preloader = new Preloader();

  // 2. Container
  const container = document.getElementById('webgl-container');
  if (!container) throw new Error('WebGL container not found');

  // 3. Load / Compute Bust Point Cloud with progress updates
  const { buffer, pointCount } = await loadOrComputeBustPointCloud((progress, stage) => {
    preloader.update(progress, stage);
  });

  // 4. Create Bust Scene
  const bustScene = new BustScene(container);
  await bustScene.init(buffer, pointCount);

  // 5. Complete preloader and start eruption & vertical light sweep
  await preloader.complete();
  audioFX.playEruption();

  bustScene.playAssemblyAnimation(() => {
    audioFX.playSweep();
    console.log('✨ 3D Bust assembly & vertical light sweep complete!');
  });

  // 6. Initialize UI Modals, HUD & Contact Modal
  const projectModal = new ProjectModal();
  const resumeModal = new ResumeModal();
  const contactModal = initContactModal();
  new HUD(bustScene, projectModal, resumeModal, contactModal);
}

// Start application
window.addEventListener('DOMContentLoaded', bootstrap);