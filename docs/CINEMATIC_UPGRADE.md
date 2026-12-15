# THE WAYFARER — CINEMATIC 3D SPACE EXPLORATION UPGRADE

This document describes the upgraded flight simulator / galaxy expedition flow,
the game-state architecture, the camera and flight-control systems, explorer
identity integration, and known limitations. It also records the root cause
of the ENTER STAR SYSTEM bug.

Run the project checks with:

```bash
npm run typecheck
npm run lint
npm run validate
npm run validate:expedition
npm run build
```

---

## 1. Game-state model

`GameMode` (in `lib/exploration/types.ts`) now covers the full lifecycle:

```ts
type GameMode =
  | "briefing"
  | "flight"
  | "galaxy-map"
  | "galaxy-approach"
  | "hyperdrive-preparation"
  | "hyperdrive"
  | "galaxy-entry"
  | "star-system-transition"
  | "system-exploration"
  | "planet-selection"
  | "planetary-approach"
  | "orbit"
  | "descent"
  | "landing"
  | "planet-surface"
  | "gameover"
  | "paused";
```

The shell (`components/flight-simulator/flight-simulator.tsx`) owns the
transitions. Every transition is guarded by a mode check so a transition can
never fire twice or from a stale mode.

Persisted selections (never reset by map open/close):

- `selectedGalaxyId` / `selectedGalaxyIdRef` — the destination galaxy
  (stable id, e.g. `GAL-001`).
- `selectedSystemId` — the selected star system (stable id, e.g. `SYS-001`).
- `currentPlanetId`, `selectedZoneId`, `selectedObject` — planetary
  selection.

## 2. Galaxy map availability

The galaxy map is a **navigation overlay**, not a mode that replaces the 3D
scene. It can be opened at any time from the flight HUD (`MAP` button), the
top bar, or from the briefing. Opening it:

- stores the underlying mode in `pausedFrom` and applies `galaxy-map`;
- suspends the flight simulation (the scene keeps rendering, position is
  preserved);
- renders `GalaxyMap` on top of the current scene;
- closing the map (its `Close map` button, the `MAP` control again, or
  `Escape`/`P` via the pause toggle) restores the underlying mode.

The map contents (GAL-001 dataset only):

- galaxy designation, name and classification;
- star systems, stars, planets with landing-availability indicators;
- explored / visited / landed status per star system;
- destination selection (galaxies, e.g. `GAL-001 — Veyraxis Spiral`);
- selected star system info panel (fixed positioning, see §4);
- pan, zoom in/out, reset view, select/deselect star systems.

## 3. Galaxy approach, hyperdrive, galaxy entry

Flow (all durations in `lib/flight-simulator/game-config.ts`):

1. **galaxy-approach** — the ship aligns with the destination; the galaxy
   grows (`shared.approach`), marker systems appear; after
   `galaxyApproachDuration` the scene signals `onApproachComplete`.
2. **hyperdrive-preparation** — engines charge (`shared.thrust` rises),
   route is calculated and navigation locks; HUD panel shows
   `DESTINATION: …` / `GALAXY: …` / `HYPERDRIVE SYSTEM` / `ROUTE CALCULATED`
   / `ENGINE CHARGE: IN PROGRESS` / `NAVIGATION: LOCKED`.
   After `hyperdrivePreparationDuration` the scene signals
   `onHyperdrivePreparationComplete`.
3. **hyperdrive** — the ship accelerates through the dimensional tunnel;
   `shared.entryProgress` drives the warp/star-streak feel; after
   `hyperdriveDuration` the scene signals `onHyperdriveComplete`.
4. **galaxy-entry** — the galaxy is revealed, star systems are detected;
   HUD panel shows `GALAXY ENTRY CONFIRMED`, the designation/name and
   `NAVIGATION SYSTEMS ONLINE` / `STAR SYSTEMS DETECTED: 03`. After
   `galaxyEntryDuration` the scene signals `onEntryComplete`, progress is
   committed (`currentGalaxyId`) and the galaxy map opens.

Skip controls (preserve existing SKIP APPROACH):

- `galaxy-approach` → skip jumps to `hyperdrive-preparation`
  (the approach is skipped, the destination and the preparation state
  initialisation are preserved);
- `hyperdrive-preparation` → `hyperdrive`;
- `hyperdrive` → `galaxy-entry`;
- `galaxy-entry` → completes entry.

## 4. Star-system information panel (galaxy map) and ENTER STAR SYSTEM

The star-system panel in the galaxy map was mis-positioned: on desktop it used
`top-1/2 -translate-y-1/2` (which can push it outside the viewport when the
panel is tall) and on mobile it relied on `inset-x-3` with no height
constraint. It is now a bottom sheet on small screens
(`inset-x-3 bottom-3 w-[min(20rem,calc(100vw-1.5rem))]`) and a docked
bottom-right panel on larger viewports
(`sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80 sm:max-h-[min(60vh,32rem)] sm:overflow-y-auto`).

ENTER STAR SYSTEM root cause: the selected star system id was only written
into shell state *inside* a 1.8 s `setTimeout` callback, while the mode
transition also happened there. Any re-render or unmount before that timeout
fired lost the selection, so the star-system scene could mount without the
selected system (or with a stale one). Fix: `enterSystem` now validates the
id against the dataset (`getStarSystem`) and stores `selectedSystemId`
immediately; the mode transition to `system-exploration` happens after the
short travel overlay. The button label is `ENTER STAR SYSTEM`.

Acceptance: every system of GAL-001 (`SYS-001`, `SYS-002`, `SYS-003`) can be
selected on the map and entered; the correct system, its star and its planets
load in the 3D star-system scene.

## 5. Camera system

`FollowCamera` (components/flight-simulator/follow-camera.tsx) now derives
the camera from a rig stored in `SimSharedState`:

- `cameraDistance`, `cameraElevation`, `cameraOrbitAngle` position the
  camera around the ship;
- `cameraLookYaw` rotates the look direction (free look);
- the camera position/look target are interpolated with exponential
  damping (smooth tracking, slight lag);
- mode-specific FOV kicks for approach / hyperdrive / galaxy entry.

`CameraLookController` (components/flight-simulator/camera-controls.tsx)
handles input at the DOM level so interface clicks are unaffected:

- pointer drag → camera orbit angle / free-look yaw;
- mouse wheel → camera distance;
- `C` → reset the camera rig to the follow position.

Flight controls (desktop): W forward, S reverse, A/D yaw, ArrowUp/Down pitch,
Q/E roll, Space boost, mouse drag look, `C` reset. Touch helm maps the same
keys (left/right also yaw, up/down also pitch).

## 6. Flight controls (3D movement)

`InputState` (lib/flight-simulator/game-types.ts) gained `forward`,
`reverse`, `yawLeft`, `yawRight`, `pitchUp`, `pitchDown`, `rollLeft`,
`rollRight`, `boost` (legacy `up/down/left/right` flags are kept in sync for
the touch helm). The flight phase in `game-canvas.tsx` integrates yaw
(rotation around Y), pitch (rotation around X) and roll (rotation around Z)
targets, and translation now includes a forward/reverse component along the
ship heading plus lateral and vertical components; `velocityZ`/`shipZ` were
added so the ship can move in three dimensions.

## 7. Explorer identity

The explorer record (components/explorer/explorer-provider.tsx) now stores a
stable `explorerId` (default `IEA-EXP-0001`) and a display `name`
(editable via `updateName`; the id never changes). The flight HUD shows:

```text
EXPLORER: <name>
IDENTIFICATION: <explorerId>
VESSEL: IEA-EXPLORER-01
```

Persistence is localStorage only, as before.

## 8. Known limitations

- The hyperdrive tunnel is a procedural warp effect (star streaking and
  entry-progress driven visuals) rather than a custom shader tunnel; the
  visual direction is atmospheric but not a pixel-accurate tunnel.
- Camera banking is a light approximation (the camera follows the ship
  with damping); a full roll-from-turn model is future work.
- Galaxy visuals are procedural (galaxy-generator); only GAL-001 and its
  dataset are explorable.
- Sound is not implemented (no assets added).
- Only one galaxy exists in the dataset; adding others requires appending
  records in `lib/exploration/galaxy-data.ts` and referencing them from a
  `Galaxy.starSystemIds`.

## 9. Adding future galaxies and destinations

1. Append the galaxy record to `lib/exploration/galaxy-data.ts`
   (`GALAXY`-style object with `id`, `name`, `designation`, `classification`,
   `levelLabel`, `description`, `starSystemIds`, `mapSeed`, `rimTint`,
   optional `morphology`).
2. Append star systems, stars, planets, stations, anomalies and landing zones
   with unique ids, cross-referencing `galaxyId`, `starId`, `planetIds`,
   `stationId`, `anomalyId` and `planet.starSystemId`.
3. Run `npm run validate:expedition` to prove all references resolve.
4. The galaxy map derives the destination list from the dataset
   (`getGalaxy` over the star systems), so no map code change is needed.
