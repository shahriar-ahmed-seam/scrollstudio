# ScrollStudio — Scroll-Timeline Animation Studio

ScrollStudio is a browser-based authoring tool for building interactive,
scroll-driven web experiences — the kind of scrollytelling you see in premium
editorial and product sites. Arrange layers, set keyframes on a timeline, scrub
through the animation, and export — all inside a real desktop-style editor UI.

![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite)
![JavaScript](https://img.shields.io/badge/JavaScript-ESM-f7df1e?logo=javascript)

## What it does

- **Layer panel** — manage the elements in your scene.
- **Timeline with keyframes** — scrub, play/pause auto-scroll, jump between scenes.
- **Properties panel** — tune transforms, easing, and timing per layer.
- **Live preview viewport** that reacts to scroll progress.
- **Keyboard-driven** workflow (Space to play, arrows to scrub, Alt+1/2/3 for scenes, and more).

## Architecture

```
src/
├── App.js        # app bootstrap + wiring
├── engine/       # scroll/keyframe animation engine
├── ui/           # layer panel, timeline, properties, preview
├── data/         # scene + demo project data
└── styles/       # design system
```

## Getting started

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # outputs to dist/
npm run preview   # preview the production build
```

## Deploy

Deployed on **Vercel** (framework: Vite, build `npm run build`, output `dist`).

## Tech

Vite · Vanilla JavaScript (ES modules) · CSS custom properties
