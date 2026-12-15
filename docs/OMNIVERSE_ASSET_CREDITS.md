# Omniverse Asset Credits

## Runtime / Libraries

- Babylon.js core/loaders/Havok packages installed via npm (`@babylonjs/core`, `@babylonjs/loaders`, `@babylonjs/havok`).
- Zustand installed via npm (`zustand`).

## 3D Models

### Explorer Character (Current)

- File: `public/models/spacewalk-astronaut.glb`
- Source: vinish.dev free 3D models (Astronauts and Space Suits pack)
- URL: https://vinish.dev/free-3d-models/astronauts-and-space-suits
- Direct file URL: https://vinish-models.pages.dev/astronauts-and-space-suits/spacewalk-astronaut.glb
- Creator: vinish.dev
- License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) — commercial use allowed with attribution; modifications allowed with note.
- Attribution (required): "Spacewalk Astronaut" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0
- Usage in project: player explorer avatar (first/third-person Omniverse game), runtime-loaded in Babylon.js.
- Notes: rigged model with Idle/Walk/Run clips; model is in metres, +Y up, origin at feet (per source). Integrated and loaded by runtime.

### Explorer Character (Previous / fallback reference)

- File: `public/models/astronaut.glb`
- Source: Google model-viewer shared assets
- URL: https://modelviewer.dev/shared-assets/models/Astronaut.glb
- License note: Apache-2.0 context (Google model-viewer shared assets). Kept in repo; no longer primary runtime character.

### The Wayfarer / Environment

- The Wayfarer interior and exterior are original procedural/constructed 3D scene geometry created in-code with Babylon primitives and PBR materials.
- Unwritten surface terrain/structures are original constructed scene geometry created in-code.

## Textures / Audio

- No external texture image assets were downloaded for the Omniverse game runtime in this pass.
- No external audio files were downloaded for the Omniverse game runtime in this pass.
- Materials use procedural PBR/standard color values.

## Notes / Limitations

- The current explorer model is a real GLB astronaut model but not a bespoke "I.E.A. exploration suit" character.
- If higher-fidelity licensed astronaut/ship interior assets are sourced later, record creator, source URL, license, and attribution in this file before use.
- Do not add copyrighted film/commercial game assets.
