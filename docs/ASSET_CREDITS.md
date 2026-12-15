# Asset Credits

This file records third-party and original assets used by THE WAYFARER experience.

## Planetary Textures (Solar System Map / Travel)

| Asset | Source | Source URL | License / Usage | Local Path | Use |
|---|---|---|---|---|---|
| Mercury texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_mercury.jpg` | Mercury planet material in Solar System map/travel |
| Venus surface texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_venus_surface.jpg` | Venus planet material in Solar System map/travel |
| Earth day map (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_earth_daymap.jpg` | Earth day surface material |
| Earth clouds (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_earth_clouds.jpg` | Earth cloud layer |
| Mars texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_mars.jpg` | Mars planet material |
| Jupiter texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_jupiter.jpg` | Jupiter planet material |
| Saturn texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_saturn.jpg` | Saturn planet material |
| Saturn ring alpha (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_saturn_ring_alpha.png` | Saturn ring material |
| Uranus texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_uranus.jpg` | Uranus planet material |
| Neptune texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_neptune.jpg` | Neptune planet material |
| Sun texture (2k) | Solar System Scope | https://www.solarsystemscope.com/textures/ | CC BY 4.0 (attribution required) | `public/textures/planets/2k_sun.jpg` | Sun visual material |

Notes:
- Solar System Scope texture downloads were used as the source for the planetary texture set. License: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Attribution: "Solar System Scope" (https://www.solarsystemscope.com/).
- Textures are used as wrapped sphere/ring materials in the 3D Solar System map and interplanetary travel scene (not as flat image overlays).

## Pluto (Fallback)

| Asset | Source | Source URL | License / Usage | Local Path | Use |
|---|---|---|---|---|---|
| Pluto visual (procedural/fallback tint) | Original fallback implementation in code (no dedicated Pluto cylindrical texture bundled) | N/A | Original project fallback | `components/wayfarer/solar-system-view.tsx` (material config) | Pluto dwarf planet appearance uses a tinted fallback material; documented as fallback |

Reason: a suitable, clearly licensed cylindrical Pluto global color texture was not bundled during this pass. Pluto is labeled as a dwarf planet and rendered as a distinct icy body.

## 3D Models / Environments (Procedural / Original)

| Asset | Source | License / Usage | Local Path | Use |
|---|---|---|---|---|
| THE WAYFARER (IEA-EXPLORER-01) spacecraft | Original procedural model (code) | Original project asset | `components/wayfarer/mercury/wayfarer-ship.tsx` | Player spacecraft in mission/travel scenes |
| I.E.A. Explorer astronaut suit | Original procedural model (code) | Original project asset | `components/wayfarer/mercury/astronaut.tsx` | Player explorer character |
| Mercury terrain/environment | Original procedural model (code) | Original project asset | `components/wayfarer/mercury/mercury-environment.tsx` | Mercury mission surface |
| Venus terrain/environment | Original procedural model (code) | Original project asset | `components/wayfarer/environments/venus-environment.tsx` | Venus mission surface |
| Earth terrain/environment | Original procedural model (code) | Original project asset | `components/wayfarer/environments/earth-environment.tsx` | Earth mission surface |
| I.E.A. Planetary Exploration Bike | Original procedural model (code) | Original project asset | `components/wayfarer/vehicles/exploration-bike.tsx` | Venus surface vehicle |
| Discovery artifact (DSC-001) | Original procedural model (code) | Original project asset | `components/wayfarer/mercury/mercury-environment.tsx` | Mercury collectible |
| Venusian artifact (DSC-002) | Original procedural model (code) | Original project asset | `components/wayfarer/environments/venus-environment.tsx` | Venus collectible |
| Earth signal relay (DSC-003) | Original procedural model (code) | Original project asset | `components/wayfarer/environments/earth-environment.tsx` | Earth collectible |

## Data / Scientific Reference Notes

- Interplanetary distances shown in-game are representative mean solar-orbit distances (km/AU) for navigation/gameplay context, not live ephemeris. Light-travel time is computed from distance / speed of light. Gameplay transit duration is compressed.
- Planetary environment visuals are original procedural artistic interpretations inspired by real planetary characteristics (not direct NASA/ESA surface photography textures).

## Notes
- No copyrighted game or film artwork was used.
- No unrelated galaxy photograph was used as a planet texture.
- Planet textures are mapped to 3D spheres/rings with lighting appropriate to the scene.
