# THE WAYFARER — Story-Driven Expedition

This document describes the current THE WAYFARER implementation in this repository (Next.js + React Three Fiber).

## Entry / flow

1. **BEGIN EXPEDITION** floating launcher (`components/layout/flight-launcher.tsx`, bottom-right) opens `/flight-simulator`.
2. **Explorer registration** (`components/wayfarer/explorer-registration.tsx`) — cinematic I.E.A. identity terminal (original SVG explorer portrait, no real-person photo). Name required (2–32 chars). Stable Explorer ID generated (`IEA-EXP-####`) and persisted locally; name editable without changing ID.
3. **Mission authorization / intro** (`components/wayfarer/wayfarer-experience.tsx`) — briefing, vessel assignment (THE WAYFARER / IEA-EXPLORER-01), destination UNI-001.
4. **Universe selection** (`components/wayfarer/universe-selection.tsx`) — reads real dataset `lib/data/universes.ts` (all 10 records). Only `UNI-001 The Origin` is unlocked; UNI-002..UNI-010 remain locked (UI + state guard). No fabricated locked-universe content.
5. **The Origin — Solar System** (`components/wayfarer/solar-system-view.tsx`) — interactive 3D map (R3F): Sun + 9 destinations (Mercury–Pluto; Pluto classified as dwarf planet), orbits/rotation, lock/completed status. Selecting a destination shows navigation data (km, AU, light-travel time, gameplay ETA). "Begin journey" starts an interplanetary travel sequence.
6. **Interplanetary travel** (`components/wayfarer/interplanetary-travel.tsx`) — in-cockpit/aboard transit scene (3D starfield, departing planet receding, destination approaching, HUD telemetry/progress). No teleport/loading-screen substitution.
7. **Planetary missions** — real-time 3D surface gameplay:
   - **EXP-001 Mercury / "THE FIRST FRAGMENT"** (`components/wayfarer/mercury-mission.tsx`): landing, exit, on-foot exploration, scanner, recover DSC-001, return/board/depart, report, unlock Venus.
   - **EXP-002 Venus / "THE SILENT RELIC"** (`components/wayfarer/planet-mission.tsx` + `components/wayfarer/environments/venus-environment.tsx`): Venus landing, deploy/mount exploration bike, follow signal across volcanic terrain, recover DSC-002 Unknown Venusian Artifact, return/board/depart, unlock Earth.
   - **EXP-003 Earth / "THE LOST TRANSMISSION"** (`components/wayfarer/planet-mission.tsx` + `components/wayfarer/environments/earth-environment.tsx`): Earth landing, locate abandoned research installation, recover DSC-003 Unidentified Signal Relay (fragmented transmission), return/board/depart.
8. **Discovery Archive** (`components/wayfarer/discovery-archive.tsx`) — persistent local archive of collected discoveries (designation, location, mission, classification, composition, purpose, collected time, fragments/research status where present).

## Architecture

- `app/flight-simulator/page.tsx` mounts `WayfarerExperience` (client). Legacy `FlightSimulator` remains in codebase but is not the page entry.
- Data-driven domain:
  - `lib/wayfarer/types.ts` — mission/objective/hint/collectible/discovery/progress/planet types.
  - `lib/wayfarer/data.ts` — Origin planets (9) + mission definitions (EXP-001/002/003 playable; EXP-004..009 structured placeholders only, not playable). Includes representative distance/travel-time helpers.
  - `lib/wayfarer/progress.ts` — local persistence (`iea-wayfarer-expedition-v1`), unlock/completion/discovery helpers. `canAccessUniverse` only allows UNI-001.
- 3D/runtime components:
  - `components/wayfarer/mercury/astronaut.tsx` — explorer controller + procedural suit/animation.
  - `components/wayfarer/mercury/wayfarer-ship.tsx` — procedural spacecraft + departure animation.
  - `components/wayfarer/vehicles/exploration-bike.tsx` — Venus bike controller.
  - `components/wayfarer/environments/*` — planet-specific terrain/sky/props/collision/height samplers.
  - `components/wayfarer/interplanetary-travel.tsx` — transit scene.

## Controls

### Explorer (on foot)
- `WASD` / arrows: move (camera-relative)
- `Shift`: run
- `Mouse drag`: orbit camera
- `F`: toggle scanner
- `E`: interact (exit/board/mount/dismount/collect)

### Exploration bike (Venus)
- `W`: accelerate
- `S`: brake/reverse
- `A/D`: steer
- `E`: dismount
- `F`: scanner

## Movement controller notes (current)
- Movement is camera-relative and decoupled from character facing (fix for prior yaw/offset feedback-loop drift).
- Frame-rate-independent acceleration/deceleration, turn smoothing, and grounded-height smoothing.
- Planet-specific terrain height + collision resolvers are injected into the controller.

## Progression / rules

- Only The Origin (UNI-001) is playable. UNI-002..010 remain locked.
- Mercury unlocked initially; EXP-001 completion unlocks Venus; EXP-002 completion unlocks Earth. Later missions remain locked/unimplemented (no fabricated completion).
- Discoveries are recorded only when physically recovered; mission completion is idempotent.

## Persistence

- Explorer identity: `localStorage` `iea-explorer-v1` (local device only).
- Expedition progress/inventory: `localStorage` `iea-wayfarer-expedition-v1` (local device only).
- Not secure authentication/cloud save.

## Validation

Run:
- `npm run typecheck`
- `npm run lint`
- `npm run build`
- `npm run validate` (if present)
- `npm run validate:expedition` (if present)

## Known limitations (honest)

- Explorer/ship/bike are original **procedural** 3D models (not imported rigged GLB characters/vehicles). Animation is procedural (no mocap clips).
- No Rapier physics engine integration; movement uses custom kinematic controller + terrain sampling + collision resolution.
- Planetary environments are original procedural interpretations (not photogrammetry/NASA DEM terrain meshes).
- Interplanetary distances are representative mean values (not live ephemeris); gameplay travel time is compressed.
- Mercury uses `mercury-mission.tsx`; Venus/Earth use generalized `planet-mission.tsx` (some shared logic still duplicated).
- Gas/ice giant destinations have no playable orbital missions.
- No backend/multiplayer/cloud save.
- Browser/WebGL manual gameplay smoke test not executed in this environment; verification is static/build checks. Manual in-browser verification is still recommended.

## Adding future missions

1. Add mission definition in `lib/wayfarer/data.ts` with stable IDs/objectives/hints/collectible/rewards.
2. Add environment/interaction components under `components/wayfarer/environments/`.
3. Wire planet in `components/wayfarer/wayfarer-experience.tsx` / mission renderer.
4. Keep progression data-driven via `completeMission`/`recordDiscovery`; do not auto-complete locked missions.
5. Update `docs/ASSET_CREDITS.md` for any external asset.
