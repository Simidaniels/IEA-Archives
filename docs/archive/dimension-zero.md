# DIMENSION ZERO — Archived Game Documentation

> Archived during Omniverse cleanup. This file preserves the original concept and implementation record for the removed DIMENSION ZERO experience. It is historical documentation, not an active product spec.

## 1. Game Identity

- **Name:** DIMENSION ZERO
- **Subtitle:** A Multidimensional Velocity Experiment
- **Route (removed):** `/omniverse/dimension-zero`
- **Role in Omniverse:** A standalone Omniverse mini-game / experiment presented separately from the Omniverse Core and exploration/archive experiences.
- **Original concept/vision (as implemented in UI copy):** Ride a futuristic dimensional motorcycle across an eight-dimensional plane. No fixed horizon, no ordinary road. Leave an energy trail and bend gravity, phase, time, reflection, and probability to survive what the plane becomes. "The road does not exist until you ride it."

## 2. Gameplay Concept

DIMENSION ZERO was a playable 3D Babylon.js experience where the player controlled a futuristic motorcycle (with a rider model) across a long, zone-based dimensional plane. The core loop combined forward motion/steering/boost/jump with dimension toggles that changed traversal rules (gravity, phase, time, reflection, probability). The game tracked speed, score, checkpoints, integrity/health, boost energy, and trail energy.

The title screen framed the player as a rider entering an eight-dimensional plane and supported local-save continuation.

## 3. Eight Dimensions

The UI/runtime exposed these eight dimension concepts:

| ID | Name | Runtime/UI meaning (as implemented/planned) |
|---|---|---|
| D1 | X | Horizontal movement axis. Always active. |
| D2 | Y | Vertical movement/elevation/jumps. Always active. |
| D3 | Z | Forward movement/velocity/depth axis. Always active. |
| D4 | Gravity Direction | Gravity inversion toggle (`1` key). Runtime flips gravity direction and rotates bike orientation. |
| D5 | Phase | Phase shift toggle (`2` key). Intended to reveal/solidify phase pathways; runtime tracks phase state and has phase bridge objects. |
| D6 | Time | Time dilation toggle (`3` key). Intended to slow unstable structures; runtime tracks time dilation state and has moving time platforms. |
| D7 | Reflection | Mirror routes toggle (`4` key). Intended to activate mirrored structures/routes; runtime tracks reflection state and has reflection objects. |
| D8 | Probability | Alternate routes toggle (`5` key). Intended to change which paths exist; runtime tracks probability state and has probability-path objects. |

**Note:** D1-D3 were represented as always-on base movement axes. D4-D8 were toggleable runtime states with world objects/systems present in code; depth/polish of each effect varied.

## 4. Motorcycle Abilities

Documented/implemented abilities (from UI/store/runtime):

- **Boost** (`Shift`): Consumes boost energy; increases speed.
- **Phase Shift** (`2` / D5): Toggles phase state for phase-dependent traversal.
- **Gravity Flip** (`1` / D4): Inverts gravity direction.
- **Energy Trail**: Trail energy stat and trail segment system existed (`trailSegments`, `trailEnergy`, trail cooldown). Intended as a tactical/light-trail mechanic.
- **Dimensional Brake** (`S` / brake control): Slows/brakes the bike.
- **Vector Jump** (`Space`): Jump/vertical impulse control.

Additional controls observed: `W/S` accelerate/brake, `A/D` steer, mouse orbit camera, `Tab` modes, `R` reset bike, `Esc` pause/menu.

## 5. Environment Zones

The runtime/world builder defined five named zones (with checkpoint zone mapping by Z position):

- **The Grid** (`Grid`) — starting zone/platform region.
- **Inversion** (`Inversion`) — gravity-themed zone.
- **Fracture** (`Fracture`) — unstable/phase/time-themed zone (phase bridges, moving time platforms).
- **Mirror** (`Mirror`) — reflection-themed zone (reflection objects/routes).
- **Null** (`Null`) — void/probability-themed zone (probability paths).

## 6. Game Modes

Modes exposed in UI and typed in store:

- **Free Ride** — Explore the dimensional plane with no restrictions.
- **Vector Race** — Hit checkpoints and chase the fastest line.
- **Survival** — Keep moving; instability punishes hesitation.
- **Light Trail** — Use your energy trail as a tactical barrier.
- **Dimensional Trials** — Solve traversal challenges using dimensions.
- **The Unknown** — No objective. Only the plane and what it becomes.

**Implementation note:** Mode selection and persistence were implemented. The runtime included checkpoints/opponents/score structures; mode-specific rule depth was partially implemented/prototyped.

## 7. Technology and Architecture

### Actual implementation (audited)

- **Framework:** Next.js App Router page at `app/omniverse/dimension-zero/page.tsx` (client game root).
- **UI:** React + TypeScript client components (`components/omniverse/game/OmniverseGameRoot.tsx`, `OmniverseGame.tsx`).
- **3D engine:** Babylon.js (`@babylonjs/core`, `@babylonjs/loaders`) with `Engine`, `Scene`, `ArcRotateCamera`, `PBRMaterial`, mesh builders, `SceneLoader`, glow layer, fog.
- **State management:** Zustand store (`lib/omniverse-game/store.ts`) for save/runtime/UI state (hydration, pause, notifications, panels, mode, dimension runtime, progression).
- **Persistence:** Local save to IndexedDB with localStorage fallback (`lib/omniverse-game/persistence.ts`).
  - Save key: `iea-omniverse-dimension-zero-v1`
  - Legacy migration key: `iea-omniverse-unwritten-v1` (migrated old Unwritten save into a Dimension Zero profile)
  - DB: `iea-omniverse-game` / store `saves`
- **Runtime:** `components/omniverse/game/runtime/GameRuntime.ts` handled scene setup, lights/materials/world building, bike construction, rider model loading, input, movement, camera follow, dimension toggles, checkpoints, trail segments, moving platforms, opponents/probability/reflection/phase objects, HUD sync.
- **Assets:** Rider GLB loaded from `/models/spacewalk-astronaut.glb` (`public/models/spacewalk-astronaut.glb`).
- **Controls/camera:** Keyboard + mouse orbit ArcRotateCamera; pause/menu/HUD overlays in React.
- **Audio:** No dedicated Dimension Zero audio system found in audited files.

### Distinguishing implemented vs planned/incomplete

**Implemented (visible in code):** route/page, title/menu UI, save/load/reset, Babylon scene bootstrap, bike/rider visual setup, world zones/platforms/checkpoints, dimension toggle state, movement/boost/jump/steer controls, HUD panels, pause/exit flow, local persistence/migration.

**Partially implemented / prototype / unclear:** full rules for every mode, complete trail combat mechanics, full dimensional trial objectives, complete opponent/race AI behavior, complete survival/probability/reflection gameplay consequences, audio, polish/balancing.

## 8. Historical Reference

- Original interface route: `/omniverse/dimension-zero` (removed from active app).
- Supplied screenshot reference: the user-provided screenshot showed the original DIMENSION ZERO game interface at `/omniverse/dimension-zero`. (Screenshot not stored in repo during this cleanup; this document preserves the audited implementation details.)

## Removal Record (this cleanup)

- Active route/components/libs for Dimension Zero were removed from the application.
- Navigation/promotional references were removed from active Omniverse UI.
- This archive document intentionally retains the DIMENSION ZERO name for historical reference.
