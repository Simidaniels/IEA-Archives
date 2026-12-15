# Architecture

## Stack and versions

| Package | Version | Role |
| --- | --- | --- |
| next | 16.5.1 | App Router, Turbopack, image optimisation |
| react / react-dom | 19.3.1 | UI runtime |
| typescript | 5.9.3 | Strict types (`strict`, `noUncheckedIndexedAccess`) |
| tailwindcss / @tailwindcss/postcss | 4.3.5 | Styling via PostCSS |
| framer-motion | 15.0.2 | Page transitions, reveals, motion policy |
| three | 0.187.0 | 3D portal |
| @react-three/fiber | 9.8.2 | React renderer for Three.js |
| @react-three/drei | 10.7.9 | Installed for future scene helpers; the portal currently uses core fiber + three |
| lucide-react | 1.91.0 | Icons |
| tsx (dev) | 4.x | Runs the content validation script |

Versions were resolved from the npm registry before installation and checked against Next 16's React peer range.

## Rendering model

Server Components by default. Client Components are limited to interaction, canvas effects and local state:

| Component | Why client |
| --- | --- |
| `SiteHeader` | mobile menu state, Escape handling, active route |
| `PageTransition` | `usePathname`, AnimatePresence |
| `MotionProvider` | Framer `MotionConfig` |
| `Reveal` / `RevealStagger` / `RevealItem` | viewport-triggered motion |
| `ExploreGrid` | search and facet state |
| `ContinuumMap` / `MultiverseMap` | zoom, pan, node selection |
| `TravelPortal` | transit activation sequence and refused states |
| `CaseFileView` | evidence reveal and discovery gating |
| `StoryEngine` | branching chapter choices |
| `RealityScanner` | region selection and scan sequence |
| `SignalDecoder` | decode progress and message reveal |
| `TranslatorConsole` | glyph composition and phrase matching |
| `ObservatoryDeck` | observable selection |
| `MarketBoard` | simulated cycle state and filters |
| `ExpeditionPlanner` | form state, readiness scoring, local plan storage |
| `IncidentSimulator` | scenario inputs and deterministic result |
| `SealedDossier` | discovery-gate check against local explorer state |
| `RecordVisual` | deterministic procedural plate |
| `ExplorerProvider` | local identity, discoveries, notifications |
| `ExplorerProfile` | progress display and reset |
| `Redaction` | reveal state |
| `StarField` | canvas animation |
| `SignalWaveform` | canvas animation |
| `HeroPortal` / `PortalScene` | WebGL capability check and R3F canvas |

Everything else (layouts, collection views, detail dossiers, the Agency page, the event feed, metadata) renders on the server. Data is passed to client components as serialisable arrays, never as full records with functions.

## Routing

```
app/
  layout.tsx                 root layout: fonts, metadata, header/footer, provider, skip link
  page.tsx                   home gateway
  agency/page.tsx
  archive/page.tsx           directory of every collection and system
  multiverse-map/page.tsx    layered navigator (universes, gateways, cities, stations, trade, fleet)
  case-files/                 index + evidence-gated detail
  storyline/page.tsx
  scanner/page.tsx
  decoder/page.tsx
  translator/page.tsx
  observatory/page.tsx
  markets/page.tsx            simulated freight market and commodity board
  expedition-builder/page.tsx local planning simulation
  incident-simulator/page.tsx deterministic response drill
  senate/page.tsx             treaties, motions and voting record
  zero-point/page.tsx         standalone datum investigation
  black-archives/             sealed record index + detail
  explorer/page.tsx
  threat-monitor/             severity dashboard + detail
  chronicles/                 era-grouped timeline + detail
  gateways/                   network index + transit detail
  personnel/ factions/ events/  index + detail
  {universes,galaxies,civilizations,species,cities,technology,resources,
   conflicts,expeditions,entities,research,fleet,stations,anomalies,
   missions,archives,transmissions}/
    page.tsx                 index (CollectionView)
    [slug]/page.tsx          detail, generateStaticParams + dynamicParams = false
  loading.tsx error.tsx not-found.tsx icon.svg
```

Next 16 conventions followed: `params` is a `Promise` and awaited in every page and `generateMetadata`; pages are static by default; `next build` uses Turbopack; `data-scroll-behavior="smooth"` is set on `<html>` so SPA navigation still resets scroll instantly.

All detail routes are prerendered at build time: **258 static pages** including indexes, detail dossiers, system pages and the not-found route.

## Data layer

`lib/data/*.ts` contains the lore as typed arrays. `lib/data/index.ts` builds an ID/slug registry at module load and exposes:

- `getRecord(key)` → `{ record, type } | undefined`
- `getTyped(key, type)` → narrowed record
- `recordHref(type, slug)` → canonical route
- `outgoing(record)` / `incoming(record)` → the cross-reference graph
- `collections` → every registered collection, used by indexes, facets and validation

`EntityType` now covers universe, galaxy, civilization, species, city, technology, vessel, station, resource, conflict, expedition, entity, experiment, blackarchive, anomaly, mission, archive, transmission, character, faction, gateway, event, threat and chronicle. New types are registered in the same collections map, so outgoing/incoming references and detail routes work without special cases. `lib/explore-data.ts` adds facet config and serialisable cards for each type; `lib/detail.ts` adds type-specific dossier sections.

Case files, story chapters, discoveries, scanner regions, alien languages, trade routes, senate treaties/votes and Zero Point files are **standalone typed arrays** with their own IDs, because they are engines or registers rather than archive records. Cross-links to them are resolved explicitly (`caseFiles`, `discoveries`, `scanRegions`, `languages`, `tradeRoutes`, `senateVotes`, `senateTreaties`, `zeroPointFiles`) and checked by the validator.

Relations are stored as `{ type, id, note }`, so every link is validated by the TypeScript union of entity types and resolved at render time. Detail pages combine outgoing and incoming references into the Cross-References section.

Records without photography omit `image`/`imageAlt`; `RecordVisual` renders a deterministic holographic identity plate derived from the record ID instead. This avoids both broken images and invented portraits.

## Local explorer state

`ExplorerProvider` wraps the app in `app/layout.tsx` and stores state in `localStorage` under `iea-explorer-v1`:

```ts
{
  designation: string;
  clearance: string;
  visited: string[];
  discoveries: string[];
  chapters: Record<string, string>;
  scans: string[];
  evidence: string[];
}
```

The server renders a neutral state; the client adopts stored state after mount. This is deliberate: reading storage during render would break hydration. Route visits and visit-condition discoveries are written in a single state update. Newly unlocked discoveries surface as dismissible, `aria-live` notifications. The data never leaves the browser and is not an account.

Expedition plans use a second key, `iea-expedition-plans-v1`. The planner reads it after mount, renders an empty list on the server and writes only when hydrated; filing a plan never contacts a server.

The `SealedDossier` gate on `/universes` reads `requiresDiscoveries` from each sealed reality and compares it against the local explorer discoveries. It shows a loading state until hydration, a sealed panel listing the missing discoveries, and the full dossier once they are logged. It is a local reading gate, not a security boundary.

## Rendering pipeline

`CollectionView` (server) → `ExploreGrid` (client) → `RecordCard`.
`renderDetail` in `lib/detail-page.tsx` resolves a slug, derives type-specific sections from `lib/detail.ts`, and renders the shared `RecordDetail` template with metadata, body prose, structured sections, links, sidebar metadata and cross-references.

## Instruments

- **Multiverse map:** a custom SVG/CSS map with zoom, pan, keyboard-selectable nodes, layer toggles (gateways, anomalies, cities, stations, trade lanes, fleet) and a readout panel. Positions are schematic and clearly labelled.
- **Transit portal:** activates a fictional transit sequence with refused states for unstable, sealed or unknown routes; no real navigation is implied.
- **Case files:** evidence items carry an optional `requires` discovery ID; sealed items display a locked state and unlock through play.
- **Story engine:** chapter choices record locally and reveal discoveries; endings are reachable without a backend.
- **Scanner:** region selection runs an animated sweep and records a local result; results are authored content.
- **Decoder:** steps through a pre-authored message; the UI states that signals are archive content.
- **Translator:** composes glyphs from a language register and matches against authored phrases with explicit confidence.
- **Observatory:** selects a galaxy and presents its catalogue data over real astronomical imagery; places remain fictional.
- **Markets:** a deterministic local freight board. Advancing a cycle recomputes fictional indices from a seeded function; there is no currency, checkout or network call.
- **Expedition builder:** scores a plan against fictional vessel, threat and supply data, then stores it in the browser. Sealed destinations are marked unavailable, mirroring the in-fiction Directorate order without pretending to enforce it.
- **Incident simulator:** a deterministic response drill over incident type, reality, severity and response. The incident log is authored from the inputs; nothing is a prediction or emergency tool.
- **Sealed realities:** dossiers withhold their survey until specific discoveries are logged locally.

## 3D portal

`HeroPortal` (client) renders a CSS portal immediately, checks WebGL support, and after an idle callback dynamically imports `PortalScene` (`ssr: false`). The scene uses a seeded PRNG for deterministic particles, additive-blended torus rings and a pulsing aperture. It is homepage-only, pointer-events-none, capped at DPR 1.5 and never loads when reduced motion is requested. The multiverse map and instruments do not depend on WebGL.

## Styling

Tailwind 4 through `@tailwindcss/postcss`, with design tokens declared in `@theme inline` and component patterns in plain CSS (see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)). Fonts are loaded with `next/font/google` and exposed as CSS variables.

## Content validation

`scripts/validate-content.ts` (run with `npm run validate`) walks every registered collection and standalone dataset and fails on:

- unresolved or wrongly typed relation targets
- unresolved IDs in universe/galaxy/civilization/mission/gateway/event/threat/chronicle fields
- unresolved IDs in species/city/technology/vessel/station/resource/conflict/expedition/entity/experiment/black-archive fields
- unresolved IDs in trade routes, senate treaties/votes and Zero Point files
- duplicate record or case IDs
- missing discovery requirements on case evidence
- unknown story transitions or reveal IDs
- unknown scan regions, chapters, languages or civilization links

## Quality gates

- `npm run validate`, `npm run typecheck`, `npm run lint`, `npm run build`
- Headless-browser QA sweep against a production server: every route × mobile/tablet/desktop widths checked for horizontal overflow, broken images, console errors, internal links and correct 404 handling
- Interaction checks: mobile navigation, search/facet filtering, redaction reveal, multiverse map select/zoom, transit portal, story choice and revisit, evidence gating, scanner, decoder, translator, discovery unlock, explorer persistence and reset

## Known limits and future work

- Content is a local static layer; a CMS or database could replace `lib/data` without touching the UI, since everything goes through the registry.
- Progress is per-browser only and is not synced across devices.
- The storyline is intentionally incomplete; see the mystery policy in [STORY_AND_LORE.md](STORY_AND_LORE.md).
- `@react-three/drei` is installed but unused; remove it if the portal stays primitive-based.
