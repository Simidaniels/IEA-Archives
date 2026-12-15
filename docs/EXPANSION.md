# Major Universe Expansion (2026)

Five interconnected expansions built on the existing archive architecture:
centralised TypeScript datasets in `lib/data/`, the shared record system
(`collections`, explorer items, dossier detail pages), the explorer
progression system, and the central image registry in `lib/images.ts`.

## New routes

| Route | Purpose |
| --- | --- |
| `/engineering` | Spacecraft Engineering Laboratory: hull selector, schematic system hotspots, specification comparison |
| `/hangars` | Spacecraft Hangars: four division bays with diagnostics and readiness |
| `/manufacturers` | Manufacturer database: yards, specialities, linked vessels |
| `/travel-simulator` | Interdimensional Travel Simulator: five-stage gateway jump |
| `/relics`, `/relics/[slug]` | Relic Database (new `relic` entity type) |
| `/lost-worlds`, `/lost-worlds/[slug]` | Lost Worlds Archive (new `lostworld` entity type) |
| `/missing-expeditions` | Open investigations into unresolved expeditions |
| `/zero-point` (expanded) | Adds evidence archive, missing-expedition index and secret-research sections to the existing investigation |

Navigation additions (existing codes preserved): Exploration gains Travel
Simulator (01.7), Spacecraft Hangars (01.8), Lost Worlds (01.9);
Intelligence gains Relic Database (04.7) and Missing Expeditions (04.8);
Technology gains Engineering Laboratory (05.6) and Manufacturers (05.7).

Vessel fleet detail pages (`/fleet/[slug]`) now render an Engineering Profile
section and a manufacturer link where catalogued.

## New / extended datasets

| Dataset | File | Records |
| --- | --- | --- |
| Manufacturers (standalone) | `lib/data/manufacturers.ts` | 8 (MFR-001…008) |
| Vessels (extended) | `lib/data/vessels.ts` | +6 (VSL-009…014: cargo, interceptor, autonomous, experimental, recovered carrier, long-range recon) |
| Relics (`relic` collection) | `lib/data/relics.ts` | 11 (REL-001…011, one per category) |
| Lost worlds (`lostworld` collection) | `lib/data/lost-worlds.ts` | 10 (LWD-001…010) |
| Zero Point evidence (standalone) | `lib/data/zero-point-evidence.ts` | 12 (ZPE-001…012) |
| Expeditions (extended) | `lib/data/expeditions.ts` | +4 (EXP-007…010) |
| Explorer discoveries (extended) | `lib/data/discoveries.ts` | +6 (DSC-011…016; new `journey` condition type) |

Record counts after expansion: 238 collection records, 16 discoveries.
`npm run validate` checks every new cross-reference (manufacturers, relic
provenance, lost-world universe/galaxy/species/anomaly/expedition links,
evidence personnel/technology/civilisation/case links, journey targets).

### Extended vessel model

`Vessel` gained optional `manufacturerId`, `operatorFactionId`,
`manufacturingPeriod` and a full `engineering` profile (hull architecture,
navigation, communications, life support, AI integration, dimensional
compatibility, capacities, range, speeds, energy consumption, a 0–10
defensive rating and limitations). Older hulls keep their legacy fields;
the laboratory labels missing profile data instead of estimating it.

## Spacecraft engineering

- **Categories covered:** Exploration, Cargo, Interdimensional Carrier,
  Research, Interceptor, Autonomous, Experimental, Military, Diplomatic,
  Long-Range Reconnaissance (plus existing Survey/Medical).
- **Manufacturers** connect to civilisations/factions and shipyard locations
  (e.g. Ring Six → Lumen Assembly/CIV-001 at Calyx; Vurr Third Ring →
  Kharvex/CIV-006 at Vurr; Architects attributed via FAC-001).
- **Engineering Laboratory** (`components/ui/engineering-lab.tsx`): real
  selectable hotspots over registry artwork (propulsion, defensive systems,
  navigation & sensors, ship systems & AI) driven by record data, plus a
  two-hull specification comparison. There are no fake rotate/zoom controls:
  no 3D models exist for these hulls, so the viewport is labelled a 2D
  inspection layout.
- **Hangars** (`components/ui/hangar-view.tsx`): four divisions
  (exploration/military/research/experimental) with bay numbers, status-derived
  launch readiness, assigned missions from vessel relations, and hull-integrity
  bars explicitly labelled as simulated diagnostics on the page.

## Travel simulator logic (`lib/travel.ts`)

Configuration flows departure universe → galaxies in that universe →
destination → direct gateways on the route → vessel compatibility
(`compatibilityFor`: threshold-incapable profiles are BLOCKED,
interceptors ADVISORY, everything else CLEARED with its catalogued note).
The jump animates the five documented stages with per-stage log lines
(instant completion under `prefers-reduced-motion`); timers are cleaned up
on unmount/reset.

Outcomes are **deterministic**: `outcomeFor(routeKey)` hashes
origin+destination+gateway+vessel into an 8-entry finding pool whose items
cross-reference existing records (TRX-001, ANO-004/006/007/008, GTW-008,
STA-005). Five gateways additionally unlock explorer discoveries
(GTW-004→DSC-011, GTW-005→DSC-012, GTW-008→DSC-013, GTW-001→DSC-014,
GTW-010→DSC-015) via the existing explorer `unlock()` — persistence through
local storage is therefore inherited, not reimplemented.

## Zero Point progression

The existing storyline (ZP-001…006, timeline, sealed endings) is unchanged.
The new evidence archive (ZPE-001…012) cross-references technologies,
relics (REL-004/005/008/009), lost worlds (LWD-001…010), expeditions
(EXP-001…010), case-file-adjacent records and Black Archive files.
Three records are discovery-gated (ZPE-008/009/012 require DSC-011/012/013,
earned through the corresponding gateway jumps); sealed records render a
redacted summary until unlocked (`components/ui/evidence-archive.tsx`).
Forbidden discoveries (ZPE-008, ZPE-011) and secret-research material
(Black Archive holdings + Reality Engine programme) are surfaced as
dedicated sections on `/zero-point`. Contradictions between records are
preserved deliberately (e.g. ZPE-004 disputed photographs, ZPE-007
signature review).

## Image assets (Phase 6)

The full subject folder tree was created under `public/images/` (34
folders, each with `.gitkeep`). Seventeen subject-specific generations were
attempted; **all failed** with a provider `Invalid credential` error, so
**0 new image assets were integrated** in this pass. New records that have
no dedicated photograph render the archive's procedural identity panels —
the documented fallback — and are listed in `docs/ASSET_CREDITS.md` with
their intended filenames. Existing assets were not reassigned to unrelated
subjects, and no legacy image was presented as a new vessel/relic/world.

Drop-in wiring for future assets: add the file, one `lib/images.ts` entry,
and the record's `image`/`imageAlt` fields. No component changes needed.

## Cross-archive relationships (highlights)

- VSL-009 ↔ REL-007 (Amber Ledger container 31) ↔ ANO-008 ↔ EXP-009
- VSL-012 Paradox ↔ TECH-001 (R-1 lattice) ↔ ZPE-003/ZPE-009
- VSL-013 Architect carrier ↔ ANO-006 (shared constant) ↔ REL-009 ↔ ZP files
- REL-008 Counting Chair ↔ ANO-008 ↔ EXP-004 ↔ BLK-003
- LWD-006 Hollow Choir's World ↔ REL-004 Hymnal Stone ↔ TECH-012/TRX-005
- LWD-009 Last Ferry's Destination ↔ EXP-006 ↔ ANO-008
- ZPE-011 Deep Garden ↔ SPC-006/CIV-010 ↔ ANO-006

## Verification (2026 expansion pass)

- `npx tsc --noEmit` — pass
- `eslint` on all touched files — pass
- `npm run validate` — pass (238 records, 16 discoveries)
- `npm run build` — pass (296 routes, +38)
- Travel logic exercised through the real module (`npx tsx`): deterministic
  per route, interceptor profile BLOCKED, cargo CLEARED, GTW-004 → DSC-011
- Prerendered HTML spot-checked for `/engineering`, `/hangars`,
  `/travel-simulator`, `/relics`, `/zero-point` content

## Outstanding limitations

1. **Imagery:** no new photographic assets (generation provider credential
   failure). Folder structure and intended filenames are ready; see
   `docs/ASSET_CREDITS.md`.
2. **3D:** no spacecraft/relic models exist; the laboratory is an honest
   labelled 2D inspection layout with real data-driven hotspots.
3. **Hangar diagnostics:** hull-integrity percentages are deterministic
   simulated readouts derived from registry status, labelled as simulated
   on the page.
4. **Visual QA:** verification was by build output, prerendered HTML and
   module-level checks; no browser session was available for manual
   responsive/visual inspection of the interactive pages.
5. Older Fleet Registry hulls (VSL-001–008) predate the manufacturer
   database and keep free-text builder strings; only newer hulls carry
   `manufacturerId` links.
