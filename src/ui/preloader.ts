// Preloader with Dark Red Circular Ring & Computation Progress

export class Preloader {
  private element: HTMLElement;
  private ringCircle: SVGCircleElement | null = null;
  private percentText: HTMLElement | null = null;
  private stageText: HTMLElement | null = null;
  private circumference = 0;

  constructor() {
    this.element = document.createElement('div');
    this.element.id = 'preloader';
    this.element.className =
      'fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070608] text-white select-none transition-opacity duration-700 pointer-events-auto';

    const radius = 54;
    this.circumference = 2 * Math.PI * radius;

    this.element.innerHTML = `
      <div class="relative flex flex-col items-center">
        <!-- Circular Ring SVG -->
        <div class="relative w-36 h-36 flex items-center justify-center">
          <svg class="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
            <!-- Background Ring -->
            <circle
              cx="60"
              cy="60"
              r="${radius}"
              stroke="rgba(80, 10, 15, 0.35)"
              stroke-width="3.5"
              fill="transparent"
            />
            <!-- Progress Ring (Dark Red / Crimson Glow) -->
            <circle
              id="progress-ring-circle"
              cx="60"
              cy="60"
              r="${radius}"
              stroke="#a3090e"
              stroke-width="3.5"
              stroke-linecap="round"
              fill="transparent"
              stroke-dasharray="${this.circumference}"
              stroke-dashoffset="${this.circumference}"
              style="filter: drop-shadow(0 0 8px rgba(163, 9, 14, 0.75)); transition: stroke-dashoffset 0.15s ease-out;"
            />
          </svg>

          <!-- Centered Counter -->
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span id="preloader-percent" class="font-mono text-2xl font-bold tracking-tight text-white/95">0%</span>
            <span class="text-[9px] uppercase tracking-widest text-red-500/70 font-mono mt-0.5">WebGL 3D</span>
          </div>
        </div>

        <!-- Stage Info & Developer Details -->
        <div class="mt-8 text-center max-w-sm px-6">
          <div class="text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-1.5">Syed Aon Abbas</div>
          <p id="preloader-stage" class="text-xs font-mono text-gray-400/80 tracking-wide transition-all duration-300">
            Initializing WebGL Shaders & Pipeline...
          </p>
        </div>
      </div>
    `;

    document.body.appendChild(this.element);
    this.ringCircle = this.element.querySelector('#progress-ring-circle');
    this.percentText = this.element.querySelector('#preloader-percent');
    this.stageText = this.element.querySelector('#preloader-stage');
  }

  public update(progress: number, stageName?: string) {
    const clamped = Math.max(0, Math.min(1.0, progress));
    const offset = this.circumference - clamped * this.circumference;
    if (this.ringCircle) {
      this.ringCircle.style.strokeDashoffset = `${offset}`;
    }
    if (this.percentText) {
      this.percentText.textContent = `${Math.round(clamped * 100)}%`;
    }
    if (stageName && this.stageText) {
      this.stageText.textContent = stageName;
    }
  }

  public complete(): Promise<void> {
    return new Promise((resolve) => {
      this.update(1.0, 'Erupting particles & assembling bust...');
      setTimeout(() => {
        this.element.style.opacity = '0';
        this.element.style.pointerEvents = 'none';
        setTimeout(() => {
          this.element.remove();
          resolve();
        }, 700);
      }, 300);
    });
  }
}
