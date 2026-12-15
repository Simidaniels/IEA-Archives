# The Omniverse Expansion

The Omniverse is a separate destination above the Multiverse: a layered
experience entered through the homepage's **ENTER THE OMNIVERSE** CTA via the
Void Breach transition, with its own navigation, classification system,
datasets, explorer and storyline — all cross-referenced to the existing
registries, which remain authoritative below it.

## Entry experience

- Homepage CTA 1 is now **EXPLORE THE MULTIVERSE** → `/universes` (unchanged
  destination/behaviour).
- CTA 2 is now **ENTER THE OMNIVERSE** (`components/ui/void-breach.tsx`): a
  portal-rendered, five-stage transition — threshold activation, geometry
  corruption, reality rupture (transmission: “IT KNOWS YOU ARE HERE.”),
  void crossing (brief flash), then navigation to `/omniverse`. Ring speeds
  and scale are stage-driven inline styles; timers are cleaned up on
  unmount, repeated clicks are ignored, a failsafe timer guarantees
  navigation, body scroll is locked while active, and
  `prefers-reduced-motion` compresses the sequence to a 500 ms fade.
  Portal rendering avoids ancestor containing blocks
  (transform/backdrop-filter) trapping the fixed overlay.

## Routes (`app/omniverse/`, shell in `app/omniverse/layout.tsx`)

| Route | Contents |
| --- | --- |
| `/omniverse` | Arrival environment, dataset-derived metrics, existence hierarchy, overview, classification system, storyline preview |
| `/omniverse/explorer` | Interactive hierarchy explorer (see below) |
| `/omniverse/clusters` | Multiverse Clusters registry (OMV-001…004) |
| `/omniverse/universes` | Universe Registry grouped by parent cluster (links to `/universes/[slug]`) |
| `/omniverse/dimensions` | Higher Dimensions (OHD-001…008) |
| `/omniverse/entities` | Omniversal Entities (OEN-001…008) |
| `/omniverse/anomalies` | Omniversal Anomalies (OAN-001…008) |
| `/omniverse/origins` | Origin Realities hypotheses (ORG-001…006) |
| `/omniverse/outer-void` | Outer Void fragments (OVD-001…006; OVD-005/006 discovery-gated) |
| `/omniverse/zero-point` | Zero Point connection summary (links into `/zero-point`) |
| `/omniverse/classified` | Classified discoveries index (sealed ZP evidence, Black Archive, classified Omniversal records) |
| `/omniverse/storyline` | Six-chapter investigation (OM-CH-01…06; later chapters discovery-gated) |

Navigation (`components/omniverse/omniverse-nav.tsx`, client): sticky bar
below the site header with Omniverse identity, the four suggested groups
(Omniverse / Existence / Intelligence / Classified), active states, a mobile
panel, and a permanent **Return to I.E.A. Archive** control.

## Classification system

Eight classes (DOCUMENTED, VERIFIED, THEORETICAL, UNCHARTED, UNSTABLE,
INACCESSIBLE, CLASSIFIED, UNKNOWN) defined once in `lib/omniverse.ts`
(`OMNI_CLASSIFICATIONS`) with description, indicator colours and access
behaviour; rendered by `components/omniverse/classification-badge.tsx`.
Access behaviour is honoured: CLASSIFIED/UNKNOWN records gate or redact
where the dataset says so (gated Outer Void fragments and storyline
chapters via explorer discoveries).

## Explorer (`components/omniverse/omniverse-explorer.tsx`)

Server-built tree (clusters → registry universes → galaxies/civilisations/
settlements/anomalies with real links) rendered as a scalable SVG hierarchy:
Omniverse root → cluster nodes → universe nodes, with selection info panel,
breadcrumbs, Back, Reset, zoom (+/− buttons, real scaling), drag-pan on the
canvas, text search (results are selectable buttons) and classification
filter (dims non-matching clusters). Every graph node is also reachable via
list buttons — dragging is never required. Node geometry is schematic;
membership/parentage come from the registries. No Three.js scene is used:
the existing portal demonstrates the lazy-Three pattern, but the explorer's
contract (touch, keyboard, small screens, no models) is better served by the
2D graph, which the brief explicitly requires as the mobile fallback.

## Data architecture (`lib/data/omniverse.ts`, types in `lib/types.ts`)

Standalone typed datasets (prefixes OMV/OHD/OEN/OAN/ORG/OVD/OM-CH), 46
records total, referencing existing records by stable ID only:

- **Clusters** group the 10 registry universes exactly once each
  (Primary: UNI-001…003 · Fractured: UNI-004, UNI-008 · Silent:
  UNI-006/009/010 · Frontier: UNI-005/007).
- **Entities/anomalies/origins/void/chapters** link to universes, galaxies,
  anomalies, technologies, relics, lost worlds, expeditions, case files and
  Zero Point files by ID.
- **Storyline** chapters OM-CH-01…06 link progressively (nextChapterId) and
  gate on discoveries DSC-011…014/017 (the last also gates OVD-006);
  DSC-018 gates nothing further and records the Outer Void visit itself.

`scripts/validate-content.ts` validates: every universe in exactly one
cluster, all contained/related/affected references, case-file references,
chapter transitions, discovery requirements, and duplicate Omniverse IDs.

## Metrics honesty

Landing-page metrics are computed from the datasets at render time
(documented multiverses = DOCUMENTED/VERIFIED clusters; verified universes =
Universe Registry entries; uncharted structures = UNCHARTED/INACCESSIBLE
dimensions + UNKNOWN void fragments; unresolved phenomena = disputed/
unverified evidence + void fragments). “Planets” in the hierarchy reads
UNKNOWN — there is no complete planetary registry.

## Assets

No new photographic assets were integrated: the environment's image
generator is unavailable in this workspace (see ASSET_CREDITS). The landing
arrival environment reuses the existing local
`/images/dimensional-portal.jpg` NASA asset with heavy darkening treatments;
explorer/records use typographic/SVG identity rather than borrowed imagery.
`public/images/omniverse/` now contains the ten subject folders
(environment, multiverse-clusters, universe-structures, higher-dimensions,
omniversal-entities, omniversal-anomalies, origin-realities, outer-void,
dimensional-boundaries, reality-structures) with `.gitkeep` placeholders,
ready for drop-in assets (file → `lib/images.ts` entry → record `image`).

## Verification (expansion pass)

- `npx tsc --noEmit` — pass
- `npm run validate` — pass (238 collection records, 18 discoveries;
  Omniverse hierarchy/reference checks included)
- `npm run lint` — 0 errors (4 pre-existing warnings in untouched
  `site-footer.tsx`)
- `npm run build` — pass (308 routes, incl. all 12 Omniverse routes)
- Prerendered HTML spot-checked for homepage CTAs and Omniverse landing/
  explorer/void content; hierarchy coverage is validator-enforced.

## Outstanding limitations

1. No new photographic/3D assets (generator credential unavailable);
   explorer is a deliberate 2D SVG visualisation, not Three.js.
2. Visual/responsive QA was by build + prerender inspection; no browser
   session was available for manual device checks across the listed widths.
3. The Void Breach journey constants (9 stages, ~38 s normal / ~8 s
   reduced-motion, in `void-breach.tsx`) are tuned by code and may want
   timing adjustments against the approved mock after a manual viewing;
   the sequence has not been eyeballed in a browser.
4. The legacy Omniverse datasets (`lib/data/omniverse.ts`: clusters,
   dimensions, old entities/anomalies/origins/void/storyline) are retained
   and still validated, but their section routes now redirect into the
   independent realm; they have no navigation entry points.

## Complete independence upgrade (realm restructure)

The Omniverse no longer presents itself as a container of multiverses. Key
changes, all verified by audit + prerender checks:

- **Concept:** not a place or structure — an environment where the agency's
  assumptions (space, time, identity, matter, causality) are unreliable.
  Central principle: the Omniverse does not have to make sense; contradictions
  are filed, not resolved.
- **Cosmology (REG-01…06):** Known Boundary (observation becomes possible),
  Unwritten Expanse, Silent Structures, Inversion Fields, The Unobserved,
  Outer Unknown (FORBIDDEN).
- **Storyline:** PRESENCE chapters PRES-01…08 (Arrival → Something Moved →
  Second Observer → Place That Remembers → Unwritten → Presence → Other
  Arrival → Unresolved), gated by DSC-017…023 discoveries; no chapter
  establishes a theory as fact.
- **Independent content (73 records):** Unknown Structures UST-001…008,
  Unidentified Entities UEN-001…008, Unknown Locations ULC-001…008,
  Unexplained Phenomena UPH-001…008, Unknown Objects UOB-001…006, Unknown
  Collectives UCI-001…004, Observation Records OBS-001…008, Expedition Logs
  WFL-01…06, Signal Records SIG-001…006, plus the Wayfarer arrival record —
  all in `lib/data/omniverse-realm.ts` / `omniverse-archive.ts`, referencing
  only each other (validator-enforced: any cross-reference escaping the
  realm fails the build).
- **Classifications:** OBSERVED / PARTIALLY UNDERSTOOD / UNRESOLVED /
  UNSTABLE / NON-LOCAL / UNCLASSIFIABLE / UNOBSERVED / FORBIDDEN
  (`INDEPENDENCE_CLASSIFICATIONS` in `lib/omniverse.ts`).
- **Navigation:** realm-only groups (Omniverse / Discoveries /
  Investigations / Restricted) in a rewritten `OmniverseNav`; landing
  rewritten around cosmology + PRESENCE; footer rewritten with realm-only
  links and dataset-derived status. All old section routes redirect into
  the realm; breadcrumbs (`RealmHeader`) never leave it.
- **Explorer:** independent `RealmExplorer` — regions ring → anchored
  structures/locations, obscured dashed nodes for UNOBSERVED/FORBIDDEN
  records, unanchored entities/phenomena/objects/collectives via search and
  lists; no node links outside the Omniverse.
- **Search:** `buildRealmIndex()` (`lib/omniverse-search.ts`, 77 entries,
  12 categories) indexes realm datasets only and is enforced by
  construction — verified queries for main-archive terms (“Reality Engine”,
  “Veyr”) return zero results; every route is `/omniverse*`. The main
  archive search is unchanged and not rendered on Omniverse routes.
- **Exit-only connection:** the single permitted path back is
  EXIT OMNIVERSE (nav + footer → `VoidExitButton` cinematic → `/`).
  Source audit: every `href` under `app/omniverse` + `components/omniverse`
  targets `/omniverse*`, except the exit control itself.

## Independent-experience upgrade (layout separation, Wayfarer, exit)

The Omniverse is now a fully separate environment at the layout level:

- **Root layout** (`app/layout.tsx`) renders only html/body, fonts, global
  CSS and the shared providers (Explorer, Motion). No environment chrome.
- **Main archive layout** (`app/(main)/layout.tsx`, a route group — the
  segment never appears in URLs) owns the skip link, cosmic background,
  `SiteHeader`, page transition and `SiteFooter` for every non-Omniverse
  route. Root-level `error/loading/not-found` files stayed at the root and
  apply globally.
- **Omniverse layout** (`app/omniverse/layout.tsx`) owns the fixed
  `OmniverseNav`, a `<main>` with top padding for that bar, and the
  dedicated `OmniverseFooter`. The two layouts never render together;
  Omniverse pages contain no main header/footer markup (verified in
  prerendered HTML: no skip link / archive chrome, Omniverse footer present).
- **Recruit Clearance** element removed from the main navbar (search icon
  and hamburger spacing unaffected; the string survives only as page
  content — hero strip, main footer, chronicle metadata).
- **EXIT OMNIVERSE** (exact wording) replaces the return link in both the
  Omniverse navbar and footer (`components/omniverse/void-exit.tsx`):
  ~1.4 s contracting-gateway sequence (“RETURN VECTOR ESTABLISHED.” →
  “RECONNECTING TO I.E.A. ARCHIVE.”) → `/`, with failsafe navigation and a
  450 ms reduced-motion path. Works from every Omniverse route.
- **The Wayfarer (IEA-EXPLORER-01)** flies the entry Void Breach: an
  original R3F model built from primitives (capsule/cone hull, canopy,
  lattice ring, fins, sensor pods/mast, blinking nav lights, engine glow +
  light, wireframe shield bubble, dust field) in
  `components/ui/wayfarer-scene.tsx`, lazily loaded only during the
  transition (dynamic import + WebGL gate, mirroring the homepage portal
  pattern; camera distance adapts to portrait aspect on resize). Stage rig:
  distant approach → closing approach → resistance (jitter, shield, engine
  flicker, warning telemetry) → pulled toward the Void → arrival offset with
  stabilising engines, under the existing CSS ring sequence and telemetry
  HUD. Total entry ≈5.2 s (600 ms reduced-motion). No external 3D asset is
  used, so no new licence surface was created; the model is original
  procedural geometry in the project’s own code.
