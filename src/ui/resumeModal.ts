// Resume Viewer & Download Trigger Modal with Ultra-Responsive Mobile Design

export class ResumeModal {
  private element: HTMLElement;
  private isOpen = false;

  constructor() {
    this.element = document.createElement('div');
    this.element.id = 'resume-modal';
    this.element.setAttribute('data-modal-id', 'resumeModal');
    this.element.className =
      'fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md opacity-0 pointer-events-none transition-all duration-300';

    this.element.innerHTML = `
      <div
        id="resume-modal-card"
        class="relative w-[95%] max-w-[380px] sm:max-w-2xl md:max-w-3xl max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto bg-[#0d0c10]/95 border border-white/10 rounded-2xl p-4 sm:p-8 shadow-2xl text-white transform scale-95 transition-all duration-300"
        style="-webkit-overflow-scrolling: touch;"
      >
        <!-- Header -->
        <div class="flex items-center justify-between pb-4 sm:pb-6 border-b border-white/10">
          <div>
            <div class="text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-red-500 font-semibold mb-0.5">Curriculum Vitae</div>
            <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">SYED AON ABBAS</h2>
            <p class="text-[11px] sm:text-xs font-mono text-gray-400 mt-0.5 truncate max-w-[220px] sm:max-w-none">Full-Stack Engineer • aonabbas7214512@gmail.com</p>
          </div>
          <div class="flex items-center gap-2">
            <button
              id="close-resume-modal"
              class="min-w-[44px] min-h-[44px] p-2.5 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 transition-colors text-gray-400 hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Close modal"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Quick Download Action Bar on Mobile -->
        <div class="mt-4 flex sm:hidden">
          <a
            href="/assets/Aon_Abbas_Resume.pdf"
            download="Aon_Abbas_Resume.pdf"
            target="_blank"
            class="w-full min-h-[44px] px-4 py-2.5 text-xs font-mono font-semibold rounded-lg bg-red-600 hover:bg-red-500 active:scale-98 text-white flex items-center justify-center gap-2 shadow-lg shadow-red-950/50 transition-all"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            Download PDF Resume
          </a>
        </div>

        <!-- Resume Sections -->
        <div class="space-y-5 sm:space-y-6 mt-4 sm:mt-6 text-sm">
          
          <!-- Summary -->
          <div>
            <h3 class="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-red-400 font-bold mb-1.5 sm:mb-2">Professional Summary</h3>
            <p class="text-gray-300 leading-relaxed text-xs sm:text-sm">
              Passionate Full-Stack Software Engineer specializing in modern WebGL 3D graphics, Three.js, Custom GLSL Shaders, Laravel, and React ecosystems. Dedicated to engineering fluid interactive experiences, clean architectures, and scalable backends.
            </p>
          </div>

          <!-- Technical Skills -->
          <div>
            <h3 class="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-red-400 font-bold mb-2 sm:mb-3">Core Competencies</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs font-mono">
              <div class="p-2.5 sm:p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div class="text-white font-semibold mb-1">Frontend & Graphics</div>
                <div class="text-gray-400 text-[11px] sm:text-xs">Three.js, WebGL, GLSL Shaders, React.js, Vite, Tailwind CSS, TypeScript, Canvas API</div>
              </div>
              <div class="p-2.5 sm:p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div class="text-white font-semibold mb-1">Backend & Systems</div>
                <div class="text-gray-400 text-[11px] sm:text-xs">Laravel 11, Node.js, Express, REST APIs, MySQL, PostgreSQL, Redis, Sanctum</div>
              </div>
              <div class="p-2.5 sm:p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div class="text-white font-semibold mb-1">Architectural Patterns</div>
                <div class="text-gray-400 text-[11px] sm:text-xs">Multi-tenant SaaS, Computational Geometry, Blue-Noise Sampling, Event-driven systems</div>
              </div>
              <div class="p-2.5 sm:p-3 rounded-lg bg-white/[0.03] border border-white/5">
                <div class="text-white font-semibold mb-1">DevOps & Tooling</div>
                <div class="text-gray-400 text-[11px] sm:text-xs">Git, Docker, CI/CD, Cloudflare Pages, Linux, Automated Testing, Postman</div>
              </div>
            </div>
          </div>

          <!-- Featured Work -->
          <div>
            <h3 class="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-red-400 font-bold mb-2 sm:mb-3">Key Implementations</h3>
            <div class="space-y-2.5 sm:space-y-3">
              <div class="p-3 sm:p-3.5 rounded-lg bg-white/[0.03] border border-white/5">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5">
                  <span class="font-bold text-white text-xs sm:text-sm">StudyVerse — Collaborative SaaS</span>
                  <a href="https://studyverse-app.pages.dev" target="_blank" class="text-[11px] font-mono text-red-400 hover:underline">studyverse-app.pages.dev</a>
                </div>
                <p class="text-[11px] sm:text-xs text-gray-400 mt-1 leading-relaxed">
                  Engineered full-stack collaborative platform utilizing Laravel 11, React, Vite, and Sanctum. Implemented real-time study rooms, course orchestration, and secure authentication.
                </p>
              </div>

              <div class="p-3 sm:p-3.5 rounded-lg bg-white/[0.03] border border-white/5">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5">
                  <span class="font-bold text-white text-xs sm:text-sm">PakLearn LMS — Institutional Platform</span>
                  <a href="https://pak-learn.freehosting.dev" target="_blank" class="text-[11px] font-mono text-red-400 hover:underline">pak-learn.freehosting.dev</a>
                </div>
                <p class="text-[11px] sm:text-xs text-gray-400 mt-1 leading-relaxed">
                  Architected scalable LMS backend using Laravel & MySQL. Automated grading matrices, progress analytics, and institutional student access pipelines.
                </p>
              </div>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div class="mt-6 pt-4 border-t border-white/10 flex justify-end">
          <a
            href="/assets/Aon_Abbas_Resume.pdf"
            download="Aon_Abbas_Resume.pdf"
            target="_blank"
            class="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-mono font-semibold rounded-lg bg-red-600 hover:bg-red-500 active:scale-98 text-white flex items-center justify-center gap-2 shadow-lg shadow-red-950/50 transition-all cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            Download Official CV (PDF)
          </a>
        </div>

      </div>
    `;

    document.body.appendChild(this.element);

    // Event listeners
    this.element.querySelector('#close-resume-modal')?.addEventListener('click', () => this.close());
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
    const card = this.element.querySelector('#resume-modal-card');
    card?.classList.remove('scale-95');
    card?.classList.add('scale-100');
  }

  public close() {
    this.isOpen = false;
    this.element.classList.remove('opacity-100', 'pointer-events-auto');
    this.element.classList.add('opacity-0', 'pointer-events-none');
    const card = this.element.querySelector('#resume-modal-card');
    card?.classList.remove('scale-100');
    card?.classList.add('scale-95');
  }
}
