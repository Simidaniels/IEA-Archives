# THE WAYFARER — Galaxy Exploration & Planetary Landing

The expedition upgrade to the Wayfarer flight simulator (`/flight-simulator`).
One connected journey: deep-space flight → galaxy approach → galaxy entry →
interactive galaxy map → 3D star system → planetary approach → orbit →
atmospheric descent → landing → planetary surface (and back to orbit).

The original obstacle-avoidance flight leg, spacecraft, launcher and HUD are
preserved; the expedition grows out of them.

## State machine

A single strongly-typed mode (`lib/exploration/types.ts`) owns the whole
journey. `modeRef` mirrors it into the 3D scenes so frame loops never read
stale React state, and `pausedFrom` remembers where pause was engaged:

```
briefing → flight → galaxy-approach → galaxy-entry → galaxy-map
  → (travel) → system-exploration ⇄ planet-selection
  → planetary-approach → orbit → descent → landing → planet-surface
  → (ascent) orbit …        flight → gameover (collision)
any pausable mode ⇄ paused
```

Scene mounting by mode family: flight family → `GameCanvas`; map → DOM
`GalaxyMap`; system family → `StarSystemCanvas`; planetary family →
`PlanetaryCanvas`. Each deck is lazy-loaded (`next/dynamic`, `ssr: false`)
and unmounts cleanly between legs. Selected galaxy/system/planet IDs are
held in the shell and only change through the explicit actions below — the
destination is never substituted mid-transition.

## The journey

1. **Flight leg (existing gameplay).** Fly the obstacle field as before.
   GAL-001's hero galaxy is visible ahead from the first second — a distant
   speck that grows as distance accumulates. The HUD destination readout
   tracks approach progress (650 world units ≈ 35–50 s). Collision still
   ends the run (restart returns here).
2. **Galaxy approach (8 s cinematic, skippable).** Autopilot centres the
   ship, speed rises, FOV widens, the galaxy fills the sky. Panels show
   designation/classification/known systems.
3. **Galaxy entry (5.5 s, skippable).** The ship passes into the hero galaxy
   (scale/position animation + disc rotation), then crossfades to the map.
4. **Galaxy map.** Interactive GAL-001 chart (below).
5. **Travel.** “Enter star system” shows a navigation transition, then the
   system deck mounts with the correct star/planets/belt/station/anomaly
   from the dataset. The system is marked visited.
6. **System exploration.** Orbiting 3D view (drei OrbitControls): drag to
   orbit, scroll/pinch to zoom. Clicking a planet/station/anomaly focuses
   the camera (tracking rig follows its orbit) and opens its data panel —
   every value comes from the dataset.
7. **Planetary approach (9 s, skippable).** The same planet, rendered by the
   same `SphereBody`, grows ahead of the ship as its centre travels from
   deep space to beneath the landing site.
8. **Orbit.** Cinematic shot: ship circling above the planetary limb.
   LANDING ZONE selection (3 predefined zones per landable world) →
   INITIATE DESCENT. Gas giants show LANDING NOT AVAILABLE (observation only).
9. **Descent (20 s, skippable).** Ship arcs from its actual orbit pose to
   above the pad, rotates nose-up, gear deploys, thrusters stabilise with a
   damped hover sway before touchdown. Atmospheric worlds get entry streak
   particles, sky colour and fog; airless bodies descend clean. Telemetry
   (altitude/velocity) streams to the HUD.
10. **Landing → surface.** Touchdown dust burst, then a third-person surface
    view: ship upright on its gear on the pad, terrain rocks, mountain ring,
    horizon curvature, planet sky. Actions that all work: *View
    surroundings* (auto-orbit camera toggle), *Return to spacecraft view*
    (camera re-seat), *Launch back into orbit* (ascent timeline → orbit),
    *Return to system navigation*.

## GAL-001 dataset (`lib/exploration/galaxy-data.ts`)

- **GAL-001 “Veyraxis Spiral”** — `EXPLORATION LEVEL 01`, three-arm spiral.
- **SYS-001 Auric Prime** (G2V gold star): PLT-001 Auric Minor (barren),
  PLT-002 Sahra (desert), PLT-003 Borealis (frozen), PLT-004 Auric Jupiter
  (gas giant, unlandable); asteroid belt; station STN-001 Auric Anchorage.
- **SYS-002 Keltherion** (A5V blue-white): PLT-005 Thalassa (ocean — the
  expedition's primary landing target), PLT-006 Pyre (volcanic, hazardous),
  PLT-007 Ichor (gas giant, unlandable).
- **SYS-003 Nullreach** (M4V red dwarf): PLT-008 Umbra (barren moon),
  PLT-009 Sable (red desert); anomaly ANO-001 “The Ull Glass”.
- 7 landable planets × 3 landing zones each; all names/classifications are
  fictional I.E.A. records. `npm run validate:expedition` proves every
  cross-reference resolves (planet→system→galaxy, zone→landable planet,
  unique IDs, station/anomaly links).

Planet surfaces are canvas-generated equirectangular textures per type
(banded gas giants with a storm spot, ocean continents + caps, volcanic
lava channels with emissive glow, fractured ice, dune deserts, cratered
rock) plus cloud layers and a fresnel atmosphere shader — no external
assets. Moons, orbit rings, an instanced asteroid belt, the station model
and the anomaly shard cluster are procedural geometry.

## Galaxy map implementation

DOM/SVG chart (`components/flight-simulator/galaxy-map.tsx`): seeded spiral
star field + arm dust lanes + warm core, dashed navigation routes, three
selectable system markers coloured by star class with visited/landed
indicators, an “unexplored sector” region label, and a system information
panel (star classification, planet count, status, ENTER STAR SYSTEM).
Interactions: pointer drag pan, wheel zoom, two-pointer pinch zoom, on-screen
zoom/reset buttons, full keyboard control (arrows pan, +/− zoom, 0 reset)
when the stage is focused; markers are real buttons with accessible labels.

## Persistence & progression

Local only: expedition progress (visited systems/planets, landings with
zone + timestamp, current selection, score) is stored in `localStorage`
under `iea-wayfarer-expedition-v1` (`lib/exploration/progress.ts`). It is
never sent to a server. Reopening the simulator offers **Resume
expedition** on the briefing screen (returns to your last system/planet)
and **Restart expedition** on the galaxy map clears it. The separate flight
best-score key is unchanged.

## HUD by mode

Flight: existing telemetry + GAL-001 destination progress. Approach/entry:
galaxy identity captions + skip. Map: galaxy designation, surveyed/landed
counts, selection panel. System: system/star identity + selected-body
panel. Planetary: planet identity + range/altitude/velocity; orbit panel
with zones; descent telemetry; surface panel with landing confirmation and
actions. Irrelevant readouts are not shown outside their modes.

## Adding content

- **Planet:** add a `Planet` record (unique `PLT-00n` id, `starSystemId`,
  visual type/colours/seed, orbit params, `landingAvailable`, landing zones
  iff landable when `true`) and reference it from the system's `planetIds`.
  Surfaces, moons, rings, approach/orbit/descent all derive from the record.
- **Star system:** add `Star` + `StarSystem` records (map position, arm,
  inclination, optional belt/station/anomaly) and list the id in a galaxy.
- **Galaxy:** add a `Galaxy` record with `starSystemIds`; the map and hero
  galaxy rim tint derive from it. (Map/hero currently target GAL-001's id
  in the shell/flight scene — parameterise when a second galaxy is added.)
- **Landing zone:** append to a landable planet's `landingZones` with
  `{planetId}-LZ{n}` designation. Run `npm run validate:expedition`.

## Camera transitions

Flight chase cam gains an FOV kick for approach/entry; system view uses a
focus rig that tweens to the selected body then hard-tracks its orbital
motion while leaving rotate/zoom to the user; planetary approach is a chase
shot, orbit a slow cinematic, descent a damped chase that begins from the
ship's true orbit pose (captured on the first descent frame), and the
surface hands over to OrbitControls centred on the landed ship.

## Limitations

- Compressed scales throughout (planets are ~90-unit spheres; distances are
  presentational, telemetry converts at 12 m/unit for flight and 120 m/unit
  in planetary scenes).
- One shared big-sphere planet model serves approach/orbit/descent; a
  detail-texture overlay keeps close-up surfaces readable at distance.
- Orbit→descent and approach→orbit ship poses are blended by camera motion
  rather than a single continuous spline; the descent itself starts exactly
  at the ship's orbit pose.
- No walking/surface EVA, scanning or resources yet — the surface scene is
  structured for those phases (ship-centred controls, terrain dressing,
  zone/planet records) without fake buttons.
- Approach/entry/descent durations are fixed timelines (skippable; pause
  freezes them).
