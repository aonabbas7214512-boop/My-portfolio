# Syed Aon Abbas — 3D Interactive Portfolio

> A cinematic, WebGL-powered developer portfolio featuring a real-time Three.js point-cloud centerpiece and an interactive portfolio interface.

<p align="center">
  <strong>Three.js · WebGL · TypeScript · Vite 6 · Tailwind CSS 4 · GLSL</strong>
</p>

<p align="center">
  <a href="https://github.com/aonabbas7214512-boop/My-portfolio">Repository</a>
  ·
  <a href="https://threejs.org/docs/">Three.js Docs</a>
  ·
  <a href="https://vite.dev/guide/">Vite Docs</a>
</p>

---

## Overview

This project is a visual portfolio experience for Syed Aon Abbas. Instead of presenting the portfolio as a conventional static page, it uses a real-time 3D point-cloud scene as the central visual identity, surrounded by a compact interface for navigating projects, viewing a résumé, and making contact.

The experience is built with Three.js and WebGL, with a custom visual treatment using cinematic gradients, typography, film grain, vignette overlays, and interactive interface elements.

## Experience Highlights

- **3D point-cloud centerpiece:** a Three.js scene designed around a particle-based 3D bust.
- **Reveal interaction:** a user-triggered transition between the particle presentation and identity reveal.
- **Cinematic visual system:** dark gradients, oversized typography, film grain, and vignette overlays.
- **Interactive portfolio navigation:** project, résumé, and contact entry points.
- **Responsive interface:** navigation and controls adapt to smaller screens and touch input.
- **Custom rendering pipeline:** WebGL rendering with shader-oriented visual effects.
- **Single-file production build option:** Vite's single-file plugin is included in the toolchain.

## Technology Stack

| Technology | Purpose |
|---|---|
| Three.js 0.170 | 3D scene and WebGL rendering |
| TypeScript | Application logic |
| Vite 6 | Development server and production build |
| Tailwind CSS 4 | Utility-first styling |
| GLSL / shaders | Custom visual effects |
| vite-plugin-singlefile | Optional single-file build output |
| jpeg-js | Image processing support in the point-cloud build script |

## Project Structure

```text
My-portfolio/
├── public/
│   └── assets/                 # Public assets, including résumé when supplied
├── scripts/
│   └── build_pointcloud.js     # Point-cloud data generation
├── src/
│   ├── main.ts                 # Application entry point
│   └── style.css               # Visual styling
├── index.html                  # Portfolio shell and interface
├── package.json
├── vite.config.ts
└── README.md
```

The exact contents of asset and source folders may evolve; consult the repository tree for the current implementation.

## Getting Started

### Requirements

- Node.js compatible with Vite 6
- npm
- A modern browser with WebGL support

### 1. Clone the repository

```bash
git clone https://github.com/aonabbas7214512-boop/My-portfolio.git
cd My-portfolio
```

### 2. Install dependencies

```bash
npm install
```

### 3. Generate point-cloud data

The production build script runs the point-cloud preparation step automatically. To run it separately:

```bash
npm run build:data
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in a WebGL-capable browser.

### 5. Build for production

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build:data` | Generate point-cloud data |
| `npm run build` | Generate point-cloud data and build the site |
| `npm run preview` | Preview the production build |

## Customization

- Update the portfolio content and project information in the application source.
- Replace or update the résumé asset referenced by the interface at `public/assets/Aon_Abbas_Resume.pdf`.
- Keep point-cloud source assets and generated data in sync when changing the 3D subject.
- Test the scene on desktop and mobile hardware because WebGL performance varies across devices.

## Performance & Browser Notes

The visual centerpiece relies on WebGL and a large particle dataset. Rendering performance depends on GPU capability, browser implementation, display resolution, and device thermal limits.

Before publishing a release, test:

- WebGL availability and graceful fallback behavior
- Mobile viewport sizing and touch interactions
- Scene initialization and asset loading
- Frame rate on low- and mid-range devices
- Reduced-motion and accessibility considerations
- Résumé and project navigation links

## Project Status

**Status: Interactive portfolio project.**

This README describes the repository's current design and build tooling. It does not claim a public production deployment or measured performance results.

## Roadmap

- [ ] Add optimized screenshots and a short screen recording
- [ ] Add a live portfolio URL when deployment is available
- [ ] Document scene lifecycle and rendering architecture
- [ ] Add WebGL fallback and reduced-motion behavior
- [ ] Add accessibility notes for interactive controls
- [ ] Record performance measurements across representative devices

## License

No explicit project license is identified in this README. Unless a license is added to the repository, do not assume the source or visual assets are available for reuse.

## Author

**Syed Aon Abbas** · [GitHub Profile](https://github.com/aonabbas7214512-boop)
