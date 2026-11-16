// Interactive HUD Controller (Navigation, Reveal Button, Background Banner Shift, Toasts)
import { BustScene } from '../scene/bustScene';
import { ProjectModal } from './projectModal';
import { ResumeModal } from './resumeModal';
import { ContactModal } from './contactModal';

export class HUD {
  private bustScene: BustScene;
  private projectModal: ProjectModal;
  private resumeModal: ResumeModal;
  private contactModal: ContactModal;

  private revealBtn!: HTMLButtonElement;
  private revealText!: HTMLElement;
  private revealIcon!: HTMLElement;
  private bgGradient!: HTMLElement;
  private giantWordmark!: HTMLElement;
  private toastElement: HTMLElement | null = null;

  constructor(
    bustScene: BustScene,
    projectModal: ProjectModal,
    resumeModal: ResumeModal,
    contactModal: ContactModal
  ) {
    this.bustScene = bustScene;
    this.projectModal = projectModal;
    this.resumeModal = resumeModal;
    this.contactModal = contactModal;

    this.initElements();
    this.bindEvents();
  }

  private initElements() {
    this.revealBtn = document.getElementById('reveal-btn') as HTMLButtonElement;
    this.revealText = document.getElementById('reveal-text') as HTMLElement;
    this.revealIcon = document.getElementById('reveal-icon') as HTMLElement;
    this.bgGradient = document.getElementById('bg-gradient') as HTMLElement;
    this.giantWordmark = document.getElementById('giant-wordmark') as HTMLElement;

    // Listen for dissolve updates from BustScene to dynamically shift background banner
    this.bustScene.onDissolveUpdate = (progress: number) => {
      this.updateBackgroundBanner(progress);
    };
  }

  private bindEvents() {
    // Reveal / Back to Dots Button
    this.revealBtn.addEventListener('click', () => {
      if (!this.bustScene.isRevealed && !this.bustScene.isRevealing) {
        this.setButtonState('revealing');
        this.bustScene.triggerReveal();
        setTimeout(() => {
          this.setButtonState('revealed');
        }, 3600);
      } else if (this.bustScene.isRevealed && !this.bustScene.isReversing) {
        this.setButtonState('reversing');
        this.bustScene.triggerReverse();
        setTimeout(() => {
          this.setButtonState('dots');
        }, 2900);
      }
    });

    // Navigation Links
    document.getElementById('nav-projects')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.projectModal.open();
    });

    document.getElementById('nav-cv')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.resumeModal.open();
    });

    // Contact button opens Contact Modal
    const handleContact = (e: Event) => {
      e.preventDefault();
      this.contactModal.open();
    };

    document.getElementById('nav-contact')?.addEventListener('click', handleContact);
    document.getElementById('nav-email')?.addEventListener('click', handleContact);
  }

  // Update background banner dynamically from silver-grey to crimson-to-black
  private updateBackgroundBanner(dissolveProgress: number) {
    const t = Math.max(0, Math.min(1.0, dissolveProgress));

    // Interpolate gradient classes & opacity
    if (this.bgGradient) {
      if (t > 0.05) {
        this.bgGradient.style.background = `linear-gradient(to bottom, 
          rgba(${Math.round(140 * (1 - t) + 90 * t)}, ${Math.round(141 * (1 - t) + 6 * t)}, ${Math.round(148 * (1 - t) + 12 * t)}, ${0.28 + 0.15 * t}), 
          rgba(${Math.round(28 * (1 - t) + 38 * t)}, ${Math.round(28 * (1 - t) + 3 * t)}, ${Math.round(34 * (1 - t) + 6 * t)}, 0.85), 
          #070608)`;
      } else {
        this.bgGradient.style.background = '';
      }
    }

    if (this.giantWordmark) {
      const r = Math.round(166 * (1 - t) + 210 * t);
      const g = Math.round(167 * (1 - t) + 20 * t);
      const b = Math.round(173 * (1 - t) + 30 * t);
      const alpha = 0.22 + 0.12 * Math.sin(t * Math.PI);
      this.giantWordmark.style.color = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }

  private setButtonState(state: 'dots' | 'revealing' | 'revealed' | 'reversing') {
    if (state === 'revealing') {
      this.revealBtn.disabled = true;
      this.revealText.textContent = 'Dissolving to Photo...';
      this.revealIcon.classList.add('animate-spin');
    } else if (state === 'revealed') {
      this.revealBtn.disabled = false;
      this.revealText.textContent = 'Back to Dots';
      this.revealIcon.classList.remove('animate-spin');
      this.revealIcon.innerHTML = `
        <svg class="w-4 h-4 text-red-400 transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      `;
    } else if (state === 'reversing') {
      this.revealBtn.disabled = true;
      this.revealText.textContent = 'Synthesizing 3D Dots...';
      this.revealIcon.classList.add('animate-spin');
    } else {
      this.revealBtn.disabled = false;
      this.revealText.textContent = 'Reveal Identity';
      this.revealIcon.classList.remove('animate-spin');
      this.revealIcon.innerHTML = `
        <span class="relative flex h-2.5 w-2.5">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
        </span>
      `;
    }
  }

  public showToast(message: string) {
    if (this.toastElement) this.toastElement.remove();

    this.toastElement = document.createElement('div');
    this.toastElement.className =
      'fixed bottom-20 sm:bottom-24 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-black/90 border border-red-500/40 backdrop-blur-md text-white text-xs font-mono shadow-2xl flex items-center gap-2 transition-all duration-300 opacity-0 translate-y-2 pointer-events-none';

    this.toastElement.innerHTML = `
      <svg class="w-4 h-4 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
      </svg>
      <span class="whitespace-nowrap">${message}</span>
    `;

    document.body.appendChild(this.toastElement);

    requestAnimationFrame(() => {
      if (this.toastElement) {
        this.toastElement.classList.remove('opacity-0', 'translate-y-2');
        this.toastElement.classList.add('opacity-100', 'translate-y-0');
      }
    });

    setTimeout(() => {
      if (this.toastElement) {
        this.toastElement.classList.remove('opacity-100', 'translate-y-0');
        this.toastElement.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => this.toastElement?.remove(), 300);
      }
    }, 2800);
  }
}
