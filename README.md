# I.E.A. Multiverse Archive

A cinematic, interactive science-fiction exploration experience built as the classified digital archive of the **Interdimensional Exploration Agency (I.E.A.)** in the year 2857.

Reality is only the beginning. The archive catalogues fictional universes, galaxies, civilizations, anomalies, missions, transmissions, characters, factions, gateways and cosmic events, all cross-referenced into one connected storyline — and gives the visitor the instruments to investigate it.

> All content is fiction. Earth, the Solar System and conventional space tourism are deliberately out of scope.

## Stack

- **Next.js 16** (App Router, Turbopack) with **React 19** and **TypeScript** (strict)
- **Tailwind CSS 4** with a custom design-token theme
- **Framer Motion** for page transitions, reveals and interface motion
- **Three.js + React Three Fiber** for the homepage dimensional portal (progressive enhancement, CSS fallback)
- **Lucide React** icons, **Google Fonts** (Orbitron + Space Grotesk)
- **tsx** for the content-integrity script

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Other commands:

```bash
npm run build      # production build
npm start          # serve the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run validate   # cross-reference integrity check for the whole content layer
```

## Routes

### Collections

| Route | Description |
| --- | --- |
| `/` | The Gateway: hero, first mystery, cosmic-event feed, featured records |
| `/agency` | The Agency: history, mandate, divisions, clearance levels, leadership, timeline |
| `/universes` + `/universes/[slug]` | Continuum index and reality dossiers |
| `/galaxies` + `/galaxies/[slug]` | Deep survey with an interactive continuum map |
| `/civilizations` + `/civilizations/[slug]` | Contact register and species profiles |
| `/anomalies` + `/anomalies/[slug]` | Containment register and anomaly dossiers |
| `/missions` + `/missions/[slug]` | Operations archive, mission-control board and mission briefs |
| `/archives` + `/archives/[slug]` | Document vault with redacted excerpts |
| `/transmissions` + `/transmissions/[slug]` | Signal intercepts and decoded messages |
| `/personnel` + `/personnel/[slug]` | Agency personnel directory and dossiers |
| `/factions` + `/factions/[slug]` | Political register, alliances and standing |
| `/gateways` + `/gateways/[slug]` | Dimensional travel network and transit portals |
| `/events` + `/events/[slug]` | Cosmic event register |
| `/threat-monitor` + `/threat-monitor/[slug]` | Severity dashboard and threat assessments |
| `/chronicles` + `/chronicles/[slug]` | Era-grouped historical timeline |
| `/species` + `/species/[slug]` | Biological encyclopedia: 13 species with morphology, language and contact status |
| `/cities` + `/cities/[slug]` | Settlements and inhabited locations across the realities |
| `/technology` + `/technology/[slug]` | Engineering registry of drives, fields and restricted systems |
| `/fleet` + `/fleet/[slug]` | Fleet registry with hull schematics, captains and mission history |
| `/stations` + `/stations/[slug]` | Orbital stations, shipyards, bastions and signals posts |
| `/resources` + `/resources/[slug]` | Strategic materials, quotas and trade restrictions |
| `/conflicts` + `/conflicts/[slug]` | Wars, blockades and the schism the archive will not call a war |
| `/expeditions` + `/expeditions/[slug]` | Missing-and-returned expedition records and manifests |
| `/entities` + `/entities/[slug]` | Unknown entities and their containment register |
| `/research` + `/research/[slug]` | Research & development programmes, prototypes and failures |
| `/black-archives` + `/black-archives/[slug]` | Sealed Directorate files with on-demand excerpts |
| `/senate` | Continuum Senate: treaties, motions and voting records |
| `/zero-point` | The Zero Point datum investigation, a standalone lore thread |
| `/archive` | Directory of every collection and interactive system |

### Interactive systems

| Route | Description |
| --- | --- |
| `/multiverse-map` | Continuum navigator: zoom, pan, layer toggles for cities, stations, trade lanes and fleet, and node inspection |
| `/case-files` + `/case-files/[slug]` | Evidence-gated investigations; evidence unlocks through discoveries |
| `/storyline` | "The Ninth Line": branching narrative with three endings |
| `/scanner` | Reality scanner: survey regions and record findings |
| `/decoder` | Signal decoder workstation for archived transmissions |
| `/translator` | Veyric and Choir Script translation console |
| `/observatory` | Cosmic observation deck for catalogued galaxies |
| `/markets` | Simulated freight market and commodity board (fictional, no payments) |
| `/expedition-builder` | Local expedition planning simulation with browser-stored plans |
| `/incident-simulator` | Deterministic incident-response drill across catalogued realities |
| `/flight-simulator` | The Wayfarer: 3D deep-space flight simulator (Three.js, keyboard + touch) — also the floating launcher, bottom-right, throughout the archive |
| `/explorer` | Local explorer identity: visited routes, discoveries, scan and story progress |

Every index supports text search and facet filtering. Every detail page is statically generated from the local content layer.

## Project structure

```
app/                 App Router routes, layouts, loading/error/not-found states
components/
  layout/            Header, footer, agency mark
  sections/          Shared collection view and page header
  ui/                Reusable archive UI (cards, grids, dossier template, effects, procedural plates)
  map/               Multiverse map
  gateways/          Transit portal
  cases/             Evidence-gated case-file view
  story/             Branching story engine
  scanner/           Reality scanner
  decoder/           Signal decoder workstation
  translator/        Alien language console
  observatory/       Cosmic observation deck
  missions/          Mission-control board
  markets/           Simulated freight market board
  expeditions/       Local expedition planner
  simulator/         Incident-response simulator
  flight-simulator/  The Wayfarer 3D flight simulator (game canvas, spacecraft, environment, HUD/menus)
  universes/         Discovery gate for sealed reality dossiers
  explorer/          Local explorer state provider and profile
lib/
  data/              Fictional lore datasets + registry/lookup layer
  types.ts           Strict content model
  detail.ts          Type-specific dossier sections
  explore-data.ts    Serialisable explorer items and facets
  site.ts            Grouped mega-menu navigation and site metadata
  flight-simulator/  Wayfarer game tuning, difficulty, collision, scoring, obstacle generation
scripts/
  validate-content.ts Cross-reference and content-integrity checks
docs/                Story bible, architecture, design system, content model, guide, credits
legacy/              The pre-migration static Space Tourism site, preserved
public/images/       Local NASA-sourced imagery
```

## Local state

The explorer identity is stored in `localStorage` under `iea-explorer-v1`. It records visited routes, unlocked discoveries, completed story chapters, scan results and evidence reads. It is **not** an account, is never sent anywhere, and can be reset from `/explorer`. Nothing in the app claims a backend or real signal processing.

Expedition plans filed from `/expedition-builder` are stored separately under `iea-expedition-plans-v1` in the same browser. Filing a plan does not schedule, reserve or launch anything.

Several realities are **sealed**: their dossiers show the public header but withhold the full account until the discoveries listed on the page are logged in the local explorer record. This is a local reading gate, not a real security control. See `/universes`.

## Visuals

Records without photography use deterministic procedural plates: specimen schematics for species, settlement diagrams for cities, dorsal schematics for fleet hulls and facility plates for stations. The same record ID always produces the same silhouette and hue. No image is traced from an existing franchise design.

## Documentation

- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Story & lore](docs/STORY_AND_LORE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Content model](docs/CONTENT_MODEL.md)
- [Development guide](docs/DEVELOPMENT.md)
- [Asset credits](docs/ASSET_CREDITS.md)
- [Flight simulator](docs/FLIGHT_SIMULATOR.md)

## Accessibility and performance

- Semantic landmarks, skip link, visible focus states and keyboard-operable navigation
- Reduced-motion support through Framer Motion's `MotionConfig` and CSS media queries
- Server Components by default; client components only for interaction, canvas effects and 3D
- The Three.js portal loads lazily, only on capable devices, and falls back to a CSS portal
- Local, optimised imagery through `next/image` (AVIF/WebP)
- Records without imagery use a deterministic procedural identity plate instead of a fake photograph

## Quality gates

```bash
npm run validate
npm run typecheck
npm run lint
npm run build
```

The validation script resolves every cross-reference in the datasets and fails on unknown IDs, duplicate records, broken story transitions, unknown discoveries and missing evidence requirements.

## Notes

- The original static site is preserved in `legacy/space-tourism/` for reference.
- This is a fictional archive: no real agencies, signals or civilizations are depicted. Simulated transit, scanning, decoding and translation are clearly labelled as fictional, local-data interfaces.
