# The Wayfarer — Deep Space Flight Simulator

> **Expedition upgrade:** the flight leg now feeds a connected galaxy
> exploration journey (GAL-001 map → star systems → planetary landing).
> See [`EXPEDITION.md`](EXPEDITION.md). The original obstacle-flight
> architecture below is preserved as the first leg.

`IEA-EXPLORER-01` · Classification: EXPLORATION / NAVIGATION / SURVIVAL

A real-time 3D spacecraft obstacle-avoidance game built with Three.js +
React Three Fiber inside the I.E.A. Multiverse Archive. This document describes
what was built, how it works, and its honest limitations.

## Route and entry points

| Route | Purpose |
| --- | --- |
| `/flight-simulator` | The simulator. A dedicated fullscreen route (`app/flight-simulator/page.tsx`) that sits **outside** both the `(main)` archive route group and the Omniverse tree, so it renders under the root layout only — no archive header/footer, no Omniverse chrome. |
| Floating launcher | `components/layout/flight-launcher.tsx`, rendered by `app/(main)/layout.tsx` only. Fixed bottom-right, safe-area aware, keyboard accessible, tooltip "ENTER FLIGHT SIMULATOR" (opening to the left of the button). Because it lives in the main layout, it appears throughout the archive but **never** in the Omniverse and never inside the simulator itself. It is also listed in the Operations mega-menu (`06.8`) and the footer Systems & Tools column. |

Exiting the simulator (`EXIT SIMULATOR`) returns to `/` (the archive home).

## Dependencies

No new packages. Three.js `^0.187.0`, `@react-three/fiber` `^9.8.2`,
`@react-three/drei` `^10.7.9`, `framer-motion` and `lucide-react` were already
installed. No physics engine and no backend were added.

## Architecture

```
app/flight-simulator/page.tsx            Server page: metadata + shell
components/flight-simulator/
  flight-simulator.tsx                   Client shell: phase state machine,
                                         keyboard input, WebGL detection,
                                         error boundary, lazy Canvas import
  game-canvas.tsx                        Canvas + Scene: owns the simulation
                                         (useFrame game loop, obstacle pool,
                                         telemetry push, impact burst)
  spacecraft.tsx                         IEA-EXPLORER-01 procedural model
  space-environment.tsx                  Stars, near dust, nebula veils,
                                         ringed planet + moon
  galaxy.tsx                             Procedural spiral galaxies (points)
  procedural-textures.ts                 Canvas-generated glow/nebula sprites
  asteroid.tsx                           Seeded vertex-displaced asteroids
  space-debris.tsx                       Debris panels, satellite fragments,
                                         derelict spacecraft
  follow-camera.tsx                      Third-person chase camera
  game-hud.tsx                           Telemetry HUD (score/distance/speed/
                                         hull/near misses)
  game-menu.tsx                          Entry briefing, pause, game-over
  touch-controls.tsx                     Coarse-pointer directional pads
components/layout/flight-launcher.tsx    Permanent archive launcher
lib/flight-simulator/
  game-config.ts                         All tuning constants
  game-types.ts                          Phase/input/obstacle/telemetry types
  game-state.ts                          Difficulty curve + seeded PRNG
  collision.ts                           Analytic sphere collision + near miss
  obstacle-generator.ts                  Weighted obstacle spawning
  scoring.ts                             Score/distance maths, local best
```

The 3D deck is loaded with `next/dynamic` (`ssr: false`) from the client shell,
so Three.js never enters the server render or the archive's main bundle and
cannot cause hydration errors. Geometries/textures created imperatively are
disposed on unmount; declaratively created R3F objects are disposed by R3F.
Leaving the route unmounts the Canvas and stops the loop.

Separation of concerns: 3D rendering (components), game state and tuning
(`lib/flight-simulator`), input (shell keyboard + touch pads writing one shared
`InputState` ref), collision (analytic, in the loop), obstacle generation
(seeded generator), HUD/menus (React, fed by throttled telemetry ~7 Hz).

## How the game loop works

The ship stays near the origin and the world streams toward it (+Z); the ship
only translates laterally (X/Y) within a fixed flight volume. This keeps
coordinates small over arbitrarily long runs. Each frame (`game-canvas.tsx`):

1. Forward speed eases toward the difficulty target for the current phase
   (entry drift 4 u/s, play 17→38 u/s by distance, game-over coast to 0).
2. Ship velocity eases toward input direction (exponential damping, so the
   ship banks into turns instead of snapping). Position is clamped to the
   flight volume; roll/pitch/yaw follow velocity.
3. Obstacles spawn ahead (−128 u), stream toward the ship with per-obstacle
   lateral drift (sine wobble) and rotation, and are recycled behind the
   camera. At most 26 are alive; React re-renders only on spawn/despawn.
4. Collisions and near misses are tested analytically (below).
5. Telemetry (score, distance, speed, near misses) is pushed to the HUD at
   0.15 s cadence — never per frame.

Phases: `entry` (cinematic camera arc + mission briefing) → `playing` →
`paused` → `gameover` (impact burst, camera shake, tumbling wreck) → restart.

## Collision and scoring

- Ship: sphere r = 1.05 (intentionally smaller than the hull).
- Obstacles: sphere r = kind radius × scale, tested at 82% of visual extent.
  Broad-phase rejects anything not near the ship's z-plane.
- A hit ends the run immediately (`gameover`): hull integrity drops to 0%,
  an impact spark burst + HUD flash play, and the result panel shows score,
  distance and near misses with restart/exit actions.
- Passing an obstacle within ~1.7 u of its collision surface awards a near
  miss (+150). Each obstacle counts once.
- Score = 2 × distance(units) + 150 × near misses. Distance is displayed in
  metres at 12 m per world unit.
- Best score is stored in `localStorage` (`iea-wayfarer-best-score`) only —
  no server persistence is claimed.

Difficulty increases smoothly with distance: forward speed 17→38 u/s, spawn
interval 1.9 s→0.9 s, active obstacle cap 10→26. Derelict spacecraft (large
hull obstacles) join the spawn weighting after 600 units.

## Controls

| Input | Action |
| --- | --- |
| W/A/S/D or arrow keys | Steer (ship always flies forward) |
| P or Esc | Pause / resume |
| Enter / Space | Start, resume (paused), restart (game over) |
| R | Restart from pause/game-over |
| Touch pads (coarse pointers) | Hold-to-steer directional buttons, lower corners |
| Buttons | Exit simulator (always visible), pause/resume, restart |

Auto-pause occurs when the tab loses visibility; inputs clear on blur,
pause and game over so keys cannot stick.

## The spacecraft

`IEA-EXPLORER-01` is modelled procedurally from Three.js primitives — no
external model files, so no licences or attribution apply: capsule fuselage,
tapered nose with sensor spike, canopy, dorsal spine, sensor pods, extruded
swept wings with wingtip pods, twin intake nacelles with nozzles, engine block
with three glowing nozzles, tail fins, radiator panels, mast/dish, panel
strips, emissive running-light strips and blinking port/starboard/mast
navigation lights. Engine flame cones flicker and scale with thrust; material
palette is aluminium, graphite and restrained cyan (matching the archive).
(The separate cinematic vessel in `components/ui/wayfarer-scene.tsx` used by
the Void Breach transition is untouched and unrelated.)

## The environment

- Near-black scene (`#010208`) with subtle exponential fog for depth — no
  flat blue wash.
- Two Drei `Stars` shells (twinkling distant layers) plus 650 near-field dust
  points streaming past at flight speed for parallax/speed sensation.
- Four procedural spiral galaxies (`galaxy.tsx`): ~2,400 additive points per
  galaxy distributed along logarithmic spiral arms with a dense warm core
  (warm white → pale gold → dusty grey, rim tints in muted violet, sand,
  natural blue and rose), a soft core-glow sprite, varied radius/tilt/
  orientation/distance, parallax-locked so they read as being at infinity.
- Three faint nebula veils (canvas-generated multi-lobe sprites at 8–13%
  opacity), a ringed planet and a moon in the far field.

## Adding things

- **New obstacle kind:** add the kind to `ObstacleKind` and `KIND_RADII` /
  `KIND_SCALES` in `obstacle-generator.ts`, build its component in
  `components/flight-simulator/` (register its root group with `registerRef`
  and seed its initial `position`), and add a case in the obstacle switch in
  `game-canvas.tsx`. Weight it in `generateObstacle`.
- **New spacecraft:** build a component like `spacecraft.tsx` (nose toward
  −Z, expose the outer group via `groupRef`, read thrust from the shared
  state ref) and swap it in `Scene`; adjust `shipCollisionRadius` in
  `game-config.ts` if the hull is much larger/smaller.
- **Environment:** add galaxies via `Galaxy` props in
  `space-environment.tsx`; add distant bodies inside `DistantBodies`
  (parallax-locked) or near-field particle layers modelled on `NearDust`.
- **Difficulty:** edit the curves in `game-state.ts` / constants in
  `game-config.ts` — everything derives from distance travelled.

## Limitations (honest)

- Collision is sphere-based only; there is no oriented bounding-box or
  per-part collision, so very elongated debris can visually graze the ship
  without registering a hit (deliberately forgiving).
- Galaxies are point sprites: there are no true dust-lane occlusion effects
  (additive points cannot darken), so dust lanes are implied by arm density
  falloff rather than rendered.
- The world-streaming approach means "distance" is simulated, and far
  scenery is parallax-locked rather than truly travelled toward.
- No audio, fuel/energy systems, missions or progression beyond score/best —
  those are planned future phases, not present features.
- On low-memory machines the default `next build` prerender workers
  (11 parallel workers over 321 pages) can run out of memory on pre-existing
  heavy archive pages (`/fleet`, `/species`). Raising the heap
  (`NODE_OPTIONS=--max-old-space-size=3072 npm run build`) completes the full
  production build successfully, `/flight-simulator` included.

## Validation performed

- `npm run typecheck` — passes.
- `npm run lint` — 0 errors (4 pre-existing unused-import warnings in
  `site-footer.tsx`, untouched).
- `npm run validate` — content validation passes (238 records).
- `next build --experimental-build-mode compile` — passes.
- Full `npm run build` — passes with `NODE_OPTIONS=--max-old-space-size=3072`
  on this machine (see Limitations); `/flight-simulator` is in the route table.
- Pure-logic checks (run via `tsx` against `lib/flight-simulator`): difficulty
  curve endpoints/caps, 400 obstacle spawns all ahead of the ship within the
  flight field, spawn distribution at 3000 u (57% asteroid / 22% debris panel /
  15% satellite / 6% derelict), collision vs. graze vs. far pass, near-miss
  window, obstacle streaming, score/distance maths — all pass.
- Dev-server smoke test: `/` serves 200 with the launcher link/tooltip;
  `/omniverse` serves 200 with no launcher (separation preserved);
  `/flight-simulator` serves 200 with the Wayfarer briefing and Start button,
  and the browser compiled and mounted the route with no hydration errors in
  the dev log (only Three.js's pre-existing `THREE.Clock` deprecation warning,
  also emitted by the existing Void Breach scene).
