# 3D Model Engine

Interactive 3D story engine built with React, Vite, Three.js, and React Three Fiber. Lesson JSON drives chapters, camera, dialogue, and hero actions (walk, wave, look, speak).

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (e.g. `http://localhost:5173`).

## Hero model

The hero loads from `public/models/robot2.glb` (source copy in `assets/models/robot2.glb`). After updating the model in Blender, copy it to `public/models/` again.

## Project structure

- `src/` — React app, story runtime, UI
- `src/lessons/` — Story JSON (e.g. `going-home.json`)
- `public/models/` — GLB assets served to the browser
- `assets/models/` — Source GLB files

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Stack

- React 19 + TypeScript + Vite
- Three.js + `@react-three/fiber` + `@react-three/drei`
- GSAP for story timelines
