# Omniverse Game Architecture

## Scope

This document describes the separate Omniverse 3D game runtime added to the existing I.E.A. application.

The Omniverse game is **independent** from the existing Multiverse game:

- Multiverse game route/runtime: `/flight-simulator` + `components/wayfarer/*` + `lib/wayfarer/*`
- Omniverse game route/runtime: `/omniverse/unwritten` + `components/omniverse/game/*` + `lib/omniverse-game/*`

No Multiverse game runtime, state, or persistence was reused.

## Route / Entry

- Entry page: `app/omniverse/unwritten/page.tsx` (server component, metadata)
- Client root: `components/omniverse/game/OmniverseGameRoot.tsx` (`next/dynamic`, `ssr: false`)
- Main UI/game shell: `components/omniverse/game/OmniverseGame.tsx`
- Runtime: `components/omniverse/game/runtime/GameRuntime.ts`
- Omniverse landing-page launcher: `components/omniverse/unwritten-launcher.tsx` (fixed bottom-right CTA on `/omniverse`, links to `/omniverse/unwritten`)

The game renders as a fixed fullscreen client experience (`fixed inset-0 z-[100]`) so it remains inside the Omniverse route while taking over the viewport. The existing Omniverse layout still provides the Omniverse-only shell for the route.

## Technology

- Next.js App Router (existing app)
- React 19 client component for game UI/HUD
- Babylon.js (`@babylonjs/core`, `@babylonjs/loaders`) for 3D runtime
- Havok (`@babylonjs/havok`) attempted for physics plugin initialization; runtime falls back to collision/raycast movement if unavailable
- Zustand for game UI/runtime state
- IndexedDB (with localStorage fallback) for local save persistence
- GLB model loading via `SceneLoader.ImportMeshAsync`

## Runtime Structure

`GameRuntime` owns:

- Engine creation and render loop
- Scene loading/disposal (`wayfarer-interior`, `unwritten-surface`)
- Player model loading (`/models/astronaut.glb`)
- First-person/third-person camera modes
- Manual movement + gravity + raycast collision checks
- Interaction prompt detection and interaction dispatch
- Objective/system/signal/evidence/expedition hooks through Zustand store
- Scene transition (Wayfarer interior <-> Unwritten surface)

## State

`lib/omniverse-game/store.ts` (Zustand) is the UI/runtime bridge.

Persisted save (`iea-omniverse-unwritten-v1`, IndexedDB DB `iea-omniverse-game`) includes:

- Explorer identity
- Settings
- Current mode/location/player position
- Ship systems
- Inventory
- Discoveries/evidence/signals/expeditions
- Objectives/decisions/flags
- World state per location (visits, interactions, object states, unexplained changes)

## Scene Management

Current scenes:

1. `wayfarer-interior` - damaged Wayfarer interior with cockpit, corridor, engineering, airlock, interactive systems.
2. `unwritten-surface` - unknown exterior terrain with Wayfarer exterior, monolith structure, artifact, observation puzzle, return path.

Scene switching is explicit (`teleportToScene`) and used by airlock/ship-entry interactions.

## Controls (Permanent Third-Person)

- WASD / arrows: move (camera-relative)
- Shift: run
- Mouse: orbit camera (pointer lock on click)
- E: interact
- Tab: objectives panel
- M: signals panel
- I: evidence panel
- X: expeditions panel
- Esc: pause/close panel

Camera is always third-person (no first-person toggle).

## Navigation / Isolation

- No main archive nav links are added by the game.
- The only exit back to main archive is `EXIT OMNIVERSE` (existing `VoidExitButton`), available in game title/pause/HUD.
- Floating launcher appears on Omniverse landing page (`/omniverse`) and links internally to `/omniverse/unwritten`.
- All game links/actions stay inside Omniverse.
- Multiverse route `/flight-simulator` and its code are untouched.
