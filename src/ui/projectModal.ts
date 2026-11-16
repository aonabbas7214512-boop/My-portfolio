// Projects Showcase Modal with Ultra-Responsive Mobile Design

export class ProjectModal {
  private element: HTMLElement;
  private isOpen = false;

  constructor() {
    this.element = document.createElement('div');
    this.element.id = 'project-modal';
    this.element.setAttribute('data-modal-id', 'projectModal');
    this.element.className =
      'fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md opacity-0 pointer-events-none transition-all duration-300';

    this.element.innerHTML = `
      <div
        id="project-modal-card"
        class="relative w-[95%] max-w-[380px] sm:max-w-2xl md:max-w-4xl max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto bg-[#0d0c10]/95 border border-white/10 rounded-2xl p-4 sm:p-8 shadow-2xl text-white transform scale-95 transition-all duration-300"
        style="-webkit-overflow-scrolling: touch;"
      >
        <!-- Header -->
        <div class="flex items-center justify-between pb-4 sm:pb-6 border-b border-white/10">
          <div>
            <div class="text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-red-500 font-semibold mb-0.5">Portfolio Highlights</div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">Featured Projects</h2>
          </div>
          <button
            id="close-project-modal"
            class="min-w-[44px] min-h-[44px] p-2.5 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 transition-colors text-gray-400 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Close modal"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Project Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mt-4 sm:mt-6">
          
          <!-- Project 1: StudyVerse -->
          <div class="group relative flex flex-col justify-between p-4 sm:p-6 rounded-xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 hover:border-red-500/40 transition-all duration-300">
            <div>
              <div class="flex items-center justify-between mb-2 sm:mb-3">
                <span class="px-2 py-0.5 text-[9px] sm:text-[10px] font-mono font-medium tracking-wide uppercase bg-red-950/60 text-red-400 border border-red-800/40 rounded-full">
                  EdTech SaaS
                </span>
                <span class="text-[10px] sm:text-xs font-mono text-gray-400">Live Production</span>
              </div>
              <h3 class="text-lg sm:text-xl font-bold text-white group-hover:text-red-400 transition-colors">StudyVerse</h3>
              <p class="text-xs sm:text-sm text-gray-300/90 mt-2 leading-relaxed">
                High-concurrency collaborative workspace. Features real-time multi-tenant rooms, automated course orchestration, secure role-based access, and instant synchronization.
              </p>
              
              <!-- Stack Badges -->
              <div class="flex flex-wrap gap-1.5 mt-3 sm:mt-4">
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">Laravel 11</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">React.js</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">Vite</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">Sanctum</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">MySQL</span>
              </div>
            </div>

            <div class="mt-5 pt-3 sm:pt-4 border-t border-white/5 flex items-center justify-between">
              <a
                href="https://studyverse-app.pages.dev"
                target="_blank"
                rel="noopener noreferrer"
                class="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-red-400 hover:text-red-300 transition-colors"
              >
                <span>Launch App</span>
                <svg class="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </a>
              <span class="text-[10px] sm:text-[11px] font-mono text-gray-500 truncate max-w-[140px] sm:max-w-none">studyverse-app.pages.dev</span>
            </div>
          </div>

          <!-- Project 2: PakLearn LMS -->
          <div class="group relative flex flex-col justify-between p-4 sm:p-6 rounded-xl bg-gradient-to-b from-white/[0.04] to-transparent border border-white/10 hover:border-red-500/40 transition-all duration-300">
            <div>
              <div class="flex items-center justify-between mb-2 sm:mb-3">
                <span class="px-2 py-0.5 text-[9px] sm:text-[10px] font-mono font-medium tracking-wide uppercase bg-red-950/60 text-red-400 border border-red-800/40 rounded-full">
                  Enterprise LMS
                </span>
                <span class="text-[10px] sm:text-xs font-mono text-gray-400">Active Deployment</span>
              </div>
              <h3 class="text-lg sm:text-xl font-bold text-white group-hover:text-red-400 transition-colors">PakLearn LMS</h3>
              <p class="text-xs sm:text-sm text-gray-300/90 mt-2 leading-relaxed">
                Enterprise Learning Management System engineered for curriculum delivery. Features robust REST APIs, grading matrices, and student analytics dashboards.
              </p>
              
              <!-- Stack Badges -->
              <div class="flex flex-wrap gap-1.5 mt-3 sm:mt-4">
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">Laravel</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">MySQL</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">REST APIs</span>
                <span class="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono bg-white/5 text-gray-300 border border-white/5 rounded">Tailwind CSS</span>
              </div>
            </div>

            <div class="mt-5 pt-3 sm:pt-4 border-t border-white/5 flex items-center justify-between">
              <a
                href="https://pak-learn.freehosting.dev"
                target="_blank"
                rel="noopener noreferrer"
                class="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-red-400 hover:text-red-300 transition-colors"
              >
                <span>Launch App</span>
                <svg class="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </a>
              <span class="text-[10px] sm:text-[11px] font-mono text-gray-500 truncate max-w-[140px] sm:max-w-none">pak-learn.freehosting.dev</span>
            </div>
          </div>

        </div>

        <!-- Footer / Contact Quick Action -->
        <div class="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-gray-400">
          <span class="text-center sm:text-left text-[11px] sm:text-xs">Inquiries: <a href="mailto:aonabbas7214512@gmail.com" class="text-white hover:text-red-400 underline underline-offset-4">aonabbas7214512@gmail.com</a></span>
          <div class="flex items-center gap-4 min-h-[44px]">
            <a href="https://github.com/aonabbas7214512-boop" target="_blank" rel="noopener" class="py-2 px-1 hover:text-white transition-colors">GitHub</a>
            <span>•</span>
            <a href="https://www.linkedin.com/in/aon-abbas-774688413" target="_blank" rel="noopener" class="py-2 px-1 hover:text-white transition-colors">LinkedIn</a>
          </div>
        </div>

      </div>
    `;

    document.body.appendChild(this.element);

    // Event listeners
    this.element.querySelector('#close-project-modal')?.addEventListener('click', () => this.close());
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }

  public open() {
    this.isOpen = true;
    this.element.classList.remove('opacity-0', 'pointer-events-none');
    this.element.classList.add('opacity-100', 'pointer-events-auto');
    const card = this.element.querySelector('#project-modal-card');
    card?.classList.remove('scale-95');
    card?.classList.add('scale-100');
  }

  public close() {
    this.isOpen = false;
    this.element.classList.remove('opacity-100', 'pointer-events-auto');
    this.element.classList.add('opacity-0', 'pointer-events-none');
    const card = this.element.querySelector('#project-modal-card');
    card?.classList.remove('scale-100');
    card?.classList.add('scale-95');
  }
}
