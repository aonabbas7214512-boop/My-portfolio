// Contact & Inquiries Modal with Ultra-Responsive Mobile Design

export class ContactModal {
  private element: HTMLElement;
  private isOpen = false;

  constructor() {
    // Check if element already exists
    const existing = document.getElementById('contact-modal');
    if (existing) {
      this.element = existing;
      this.bindEvents();
      return;
    }

    this.element = document.createElement('div');
    this.element.id = 'contact-modal';
    this.element.setAttribute('data-modal-id', 'contactModal');
    this.element.className =
      'fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md opacity-0 pointer-events-none transition-all duration-300';

    this.element.innerHTML = `
      <div
        id="contact-modal-card"
        class="relative w-[95%] max-w-[380px] sm:max-w-md max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto bg-[#0d0c10]/95 border border-white/10 rounded-2xl p-4 sm:p-7 shadow-2xl text-white transform scale-95 transition-all duration-300"
        style="-webkit-overflow-scrolling: touch;"
      >
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 sm:pb-5 border-b border-white/10">
          <div>
            <div class="text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-red-500 font-semibold mb-0.5">Direct Communication</div>
            <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">Get In Touch</h2>
          </div>
          <button
            id="close-contact-modal"
            class="min-w-[44px] min-h-[44px] p-2.5 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 transition-colors text-gray-400 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Close contact modal"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="space-y-3 sm:space-y-4 mt-4 text-sm">
          <!-- Direct Email Box -->
          <div class="p-3.5 sm:p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <span class="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold block mb-1">Email Address</span>
            <div class="text-xs sm:text-sm font-mono text-gray-200 break-all select-all font-medium mb-3">
              aonabbas7214512@gmail.com
            </div>
            
            <div class="flex items-center gap-2">
              <button
                id="copy-contact-email"
                class="flex-1 min-h-[44px] px-3 py-2 text-xs font-mono font-semibold rounded-lg bg-red-600 hover:bg-red-500 active:scale-98 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-red-950/40"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                </svg>
                <span>Copy Email</span>
              </button>
              <a
                href="mailto:aonabbas7214512@gmail.com"
                class="min-h-[44px] px-3 py-2 text-xs font-mono font-semibold rounded-lg bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 text-gray-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
                <span>Send</span>
              </a>
            </div>
          </div>

          <!-- Social Links -->
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <a
              href="https://github.com/aonabbas7214512-boop"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-[44px] p-2.5 sm:p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] active:bg-white/10 border border-white/10 transition-colors flex items-center justify-center gap-2 text-xs font-mono text-gray-300 hover:text-white"
            >
              <svg class="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              <span>GitHub</span>
            </a>

            <a
              href="https://www.linkedin.com/in/aon-abbas-774688413"
              target="_blank"
              rel="noopener noreferrer"
              class="min-h-[44px] p-2.5 sm:p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] active:bg-white/10 border border-white/10 transition-colors flex items-center justify-center gap-2 text-xs font-mono text-gray-300 hover:text-white"
            >
              <svg class="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              <span>LinkedIn</span>
            </a>
          </div>

          <!-- Status badge -->
          <div class="pt-2 text-center">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Available for Software Engineering Roles
            </span>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(this.element);
    this.bindEvents();
  }

  private bindEvents() {
    this.element.querySelector('#close-contact-modal')?.addEventListener('click', () => this.close());
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });

    this.element.querySelector('#copy-contact-email')?.addEventListener('click', () => {
      const email = 'aonabbas7214512@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        const btn = this.element.querySelector('#copy-contact-email span');
        if (btn) btn.textContent = 'Copied!';
        setTimeout(() => {
          if (btn) btn.textContent = 'Copy Email';
        }, 2000);
      });
    });
  }

  public open() {
    this.isOpen = true;
    this.element.classList.remove('opacity-0', 'pointer-events-none');
    this.element.classList.add('opacity-100', 'pointer-events-auto');
    const card = this.element.querySelector('#contact-modal-card');
    card?.classList.remove('scale-95');
    card?.classList.add('scale-100');
  }

  public close() {
    this.isOpen = false;
    this.element.classList.remove('opacity-100', 'pointer-events-auto');
    this.element.classList.add('opacity-0', 'pointer-events-none');
    const card = this.element.querySelector('#contact-modal-card');
    card?.classList.remove('scale-100');
    card?.classList.add('scale-95');
  }
}

let instance: ContactModal | null = null;
export function initContactModal(): ContactModal {
  if (!instance) {
    instance = new ContactModal();
  }
  return instance;
}
