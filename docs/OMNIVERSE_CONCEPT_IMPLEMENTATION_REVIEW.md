# Omniverse Concept Implementation Review

## Source Document (Primary Conceptual Reference)

- Document: `IEA_Omniverse_Game_Concepts.docx` (project root)
- Reviewed: 2026-03-15
- Extraction method: DOCX text extraction (`word/document.xml`) + embedded media inspection.
- Embedded media found: `image1.png`, `image2.jpg`, `image3.jpg`, `image4.jpg`, `image5.jpg`, `image6.jpg`, `image7.jpg` (copied to `docs/omniverse-concept-reference/` for reference).
- Note: image pixels were not semantically analyzed by a vision model in this session; text content and gameplay concepts were reviewed from the extracted document text.

## Document Concepts (Preserved Terminology)

The document defines six interconnected Omniverse experiences:

1. **THE UNWRITTEN** (flagship) — open-world exploration, survival and mystery.
2. **THE PRESENCE** — psychological horror and investigation.
3. **DIMENSIONAL BREACH** — real-time spacecraft survival simulator.
4. **UNKNOWN SIGNAL** — puzzle and intelligence investigation.
5. **THE EXPEDITION** — strategic expedition management.
6. **THE OBSERVER** — reality-manipulation puzzle game.

Core concept: shared Omniverse exploration record; discoveries/decisions/logs/unresolved mysteries carry between modes. Omniverse remains largely unknown; discoveries may be incomplete, contradictory, or impossible to classify.

## Concept-to-Implementation Comparison

### 1. THE UNWRITTEN (Flagship)
**Document intent:** Explore unknown environments aboard damaged Wayfarer; discover structures/entities; collect unusual materials; decode signals/records; manage spacecraft resources; survive events; decisions shape discoveries. Signature mechanic: environment remembers actions.

**Current implementation (partial/playable foundation):**
- ✅ Dedicated `/omniverse/unwritten` 3D game route and Babylon runtime.
- ✅ Damaged Wayfarer interior (walkable corridor/cockpit/engineering/airlock) and surface environment.
- ✅ Explorer identity, local persistent save.
- ✅ Resource management (oxygen/power/engine/nav/hull/crew condition/dimensional stability).
- ✅ Physical interactions (repair/inspect/analyze/collect/scan/enter-exit ship).
- ✅ Discoveries/logs recorded.
- ✅ Environment-memory foundation (persistent world state, object states, unexplained changes, return-visit changes).
- ⚠️ Partial: environment is compact (not open-world); limited structures/entities/materials.
- ⚠️ Partial: decisions shape some records but not a deep branching narrative.
- ❌ Missing: larger unknown environments/biomes, multiple structures, entities with behavior, richer survival events, mission chains.

### 2. THE PRESENCE
**Document intent:** Something appears to observe player; footage/voices/impossible coordinates/images with missing objects; compare contradictory evidence; investigate locations; decide if signal is entity/environmental effect/other. Possible message: "YOU HAVE ALREADY BEEN HERE."

**Current implementation (foundation):**
- ✅ Evidence panel with recordings/logs/coordinates/message records.
- ✅ Contradictory evidence flags and linked evidence.
- ✅ "YOU HAVE ALREADY BEEN HERE." message present.
- ✅ Player interpretation field (persistent).
- ⚠️ Partial: no actual footage/audio media playback system; no location-based investigation scenes.
- ❌ Missing: observation footage review mechanics, audio comparison tools, entity/environment ambiguity gameplay, staged appearances.

### 3. DIMENSIONAL BREACH
**Document intent:** Real-time spacecraft survival simulator; keep Wayfarer operational through unstable regions; system failures, unreliable routes, consequences.

**Current implementation (partial/playable foundation):**
- ✅ Real-time system state and drain/repair mechanics.
- ✅ Engine/oxygen/power/navigation/hull/crew condition/dimensional stability tracked.
- ✅ Repair interactions and airlock gating consequences.
- ⚠️ Partial: no route-choice travel simulation during breach; limited random events.
- ❌ Missing: route selection with risk tradeoffs, dynamic breach events, crew management depth.

### 4. UNKNOWN SIGNAL
**Document intent:** Analyze waveforms, identify repeating patterns, reconstruct fragmented messages, compare transmissions, investigate messages that change after being decoded.

**Current implementation (foundation):**
- ✅ Signal panel with waveform visualization, fragments, notes, status.
- ✅ Manual fragment reconstruction.
- ✅ Message decode outcome (including contradictory message case).
- ⚠️ Partial: pattern comparison is basic; no deep frequency puzzle mechanic.
- ❌ Missing: cross-signal comparison gameplay, post-decode mutation events in world, richer decoding puzzles.

### 5. THE EXPEDITION
**Document intent:** Strategic expedition management; select vessels/teams/equipment/supplies/objectives; send expeditions; review discoveries/missing personnel/contradictory return records.

**Current implementation (foundation):**
- ✅ Expedition panel with planning and deploy/resolve flow.
- ✅ Stateful outcomes: returned / contradictory / missing.
- ✅ Records persist in shared Omniverse save.
- ⚠️ Partial: simplified random resolution; limited player choice impact.
- ❌ Missing: meaningful resource allocation tradeoffs, team/equipment selection UI depth, expedition map/regions, consequences feeding world state.

### 6. THE OBSERVER
**Document intent:** Observation changes environment; structures reveal alternate states by position; objects appear only when not observed; geometry changes with perspective; puzzles by manipulating observation.

**Current implementation (foundation mechanic):**
- ✅ One observation-dependent object (disappears when directly observed).
- ✅ Discovery recorded on trigger.
- ⚠️ Partial: single mechanic only.
- ❌ Missing: perspective-reveal structures, non-Euclidean/geometry-shift puzzles, multi-step observation puzzle chains.

## Interconnected Experience (Document Requirement)
**Document intent:** One shared Omniverse exploration record across modes; not disconnected titles.

**Current implementation (partial):**
- ✅ One shared local save/store for identity, discoveries, signals, evidence, expeditions, world changes, objectives, flags.
- ✅ Cross-system triggers exist (e.g., signal analysis/evidence/objectives/airlock/world memory).
- ⚠️ Partial: mode boundaries are mostly UI/system foundations, not fully distinct playable mode loops.
- ❌ Missing: full "carry between game modes" progression loops and mode-specific scenes/challenges.

## Narrative / Design Fidelity Notes
- Preserved: Wayfarer, Omniverse unknown/contradictory tone, "YOU HAVE ALREADY BEEN HERE", environment-memory, unresolved mysteries.
- Needs improvement: stronger mystery pacing, more contradictory records over time, less explicit UI exposition, more environmental storytelling.
- Must avoid: premature explanation of The Presence, generic sci-fi tropes replacing unknown/contradictory feel.

## Priority Gaps (Next)
1. Browser-verify and fix actual gameplay bugs (movement/collision/camera/interaction/scene transitions).
2. Improve visual quality with licensed 3D assets (explorer, Wayfarer, environment structures).
3. Deepen Dimensional Breach + The Unwritten loop (events, repairs, exploration objectives).
4. Expand environment memory into multiple revisitable state changes.
5. Make Unknown Signal/The Presence/Observer mechanically richer and connected to world exploration.
6. Expand Expedition outcomes to affect world/systems.
