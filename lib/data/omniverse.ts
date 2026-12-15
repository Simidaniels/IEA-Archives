import type {
  HigherDimension,
  MultiverseCluster,
  OmniversalAnomaly,
  OmniversalEntity,
  OmniverseChapter,
  OriginReality,
  OuterVoidRecord,
} from "@/lib/types";

/**
 * Omniverse datasets. Standalone research collections layered above the
 * existing registries: clusters group the existing universes (the Universe
 * Registry remains the source of truth — universes are referenced by ID,
 * never duplicated), and every cross-reference resolves to a real record.
 */

export const multiverseClusters: MultiverseCluster[] = [
  {
    id: "OMV-001",
    slug: "primary-continuum",
    name: "The Primary Continuum",
    classification: "VERIFIED",
    containedUniverseIds: ["UNI-001", "UNI-002", "UNI-003"],
    dimensionalProperties:
      "Three adjacent realities sharing a common border complex. Physical constants are compatible across all three; the Origin (UNI-001) anchors the set, the Forgotten Dimension (UNI-002) overlaps it, and the Eternal Empire (UNI-003) observes it through controlled time.",
    stability: "Stable with managed shear at the UNI-001/UNI-002 seam",
    discoveryHistory:
      "Catalogued 2847–2851 during the founding surveys. The Primary Continuum is the best-documented cluster in the archive and the calibration baseline against which every other cluster is measured.",
    observationStatus: "ACTIVE — continuous monitoring",
    summary:
      "The documented home cluster: Origin, Forgotten Dimension and Eternal Empire, bound by the Overlap seam and the strongest gateway network in the registry.",
    description:
      "The Primary Continuum is where the agency learned its trade. Its three realities are mutually reachable, mutually observable, and — since the Overlap began reporting border shear — increasingly unwilling to stay politely separate. Gateway traffic, treaty law and the Zero Point datum were all calibrated inside this cluster, which is why its anomalies matter out of proportion to their size.",
    relatedAnomalyIds: ["ANO-005", "ANO-004"],
    relatedEntityIds: ["ENT-005", "OEN-004"],
    linkedIds: ["UNI-001", "UNI-002", "UNI-003", "GTW-007", "GTW-002"],
  },
  {
    id: "OMV-002",
    slug: "fractured-continuum",
    name: "The Fractured Continuum",
    classification: "UNSTABLE",
    containedUniverseIds: ["UNI-004", "UNI-008"],
    dimensionalProperties:
      "Two realities whose shared boundary failed catastrophically in the Fracture event. Constants vary by shard; the Furnace Reality persists inside the fracture's thermal margin like a held breath.",
    stability: "Unstable — fracture margin contained, not healed",
    discoveryHistory:
      "The Fracture was recorded in 2850. The Furnace Reality was sealed the same year and remains accessible only through monitored thresholds (GTW-010).",
    observationStatus: "ACTIVE — quarantined sectors",
    summary:
      "The broken cluster: the Fractured Reality and the sealed Furnace, where reality's failure modes are studied at the cost of the people who live inside them.",
    description:
      "Everything the agency knows about dimensional failure, it learned here. The Shard Collective — the Fracture's surviving population, distributed across host bodies — is the cluster's primary civilisation and its primary evidence: a society rebuilt from fragments, filing identity claims the way other societies file taxes. The Furnace Reality's evacuation (EXP-006) added three arrivals nobody can account for, and the cluster file has been open ever since.",
    relatedAnomalyIds: ["ANO-002", "ANO-008"],
    relatedEntityIds: ["OEN-007"],
    linkedIds: ["UNI-004", "UNI-008", "GTW-003", "GTW-010", "EXP-006"],
  },
  {
    id: "OMV-003",
    slug: "silent-continuum",
    name: "The Silent Continuum",
    classification: "CLASSIFIED",
    containedUniverseIds: ["UNI-006", "UNI-009", "UNI-010"],
    dimensionalProperties:
      "Three realities around which the agency's instruments behave like guests: the Silent Reality returns edited logs, the Unwritten Reality revises its records, and the Zero Point reality (UNI-010) contains the datum the entire archive is measured from — and has never been directly observed.",
    stability: "Unknown — stability claims cannot be independently verified",
    discoveryHistory:
      "Catalogued 2851–2857 under seal. Every attempt to survey this cluster has produced records that disagree with each other in ways the review boards have stopped calling errors.",
    observationStatus: "CLASSIFIED — observation by proxy only",
    summary:
      "The sealed cluster: Silent, Unwritten and Zero Point realities, where the archive's own record-keeping is part of the phenomenon.",
    description:
      "The Silent Continuum is three realities and one editorial problem. The Silent Reality rewrites navigation logs (GTW-008's condition is filed here). The Unwritten Reality's records change when re-read. The Zero Point reality anchors the datum and contains, by sealed hypothesis, the entity the archive may be generating by cataloguing it (ENT-005). The cluster is classified as a whole, not because its contents are dangerous, but because observing it changes the observation — a sentence the Directorate approved twice and then stopped minuting.",
    relatedAnomalyIds: ["ANO-007", "ANO-008"],
    relatedEntityIds: ["ENT-005", "ENT-006", "OEN-001"],
    linkedIds: ["UNI-006", "UNI-009", "UNI-010", "GTW-008", "BLK-002"],
  },
  {
    id: "OMV-004",
    slug: "frontier-continuum",
    name: "The Frontier Continuum",
    classification: "THEORETICAL",
    containedUniverseIds: ["UNI-005", "UNI-007"],
    dimensionalProperties:
      "Two realities at the edge of the catalogue: the Unknown (UNI-005), which refuses a stable name, and the Mirrored Continuum (UNI-007), whose far side reflects surveys with unsettling fidelity. Connections between the two are inferred, never confirmed.",
    stability: "Unverified — no independent confirmation possible at present",
    discoveryHistory:
      "UNI-005 sighting reports date to 2851; the Mirrored Continuum was reached in 2853 and has returned every survey vessel with a mirror-imaged log. Cluster membership itself is THEORETICAL.",
    observationStatus: "UNVERIFIED — frontier monitoring",
    summary:
      "The uncharted pair: an unnamed reality and its mirror, filed together because both refuse to be entered twice the same way.",
    description:
      "The Frontier Continuum is the archive's honest edge. The Unknown has been observed, never entered; the Mirrored Continuum has been entered, never quite remembered correctly. Whether they belong to one cluster, two, or a structure with no membership concept at all is an open research question the working group files under ZPE-012's shadow: the possibility that the catalogue's outermost shelf is a property of the shelving.",
    relatedAnomalyIds: ["ANO-007", "ANO-001"],
    relatedEntityIds: ["OEN-002", "OEN-008"],
    linkedIds: ["UNI-005", "UNI-007", "GTW-005", "GTW-009"],
  },
];

export const higherDimensions: HigherDimension[] = [
  {
    id: "OHD-001",
    slug: "spatial-extension",
    name: "Spatial Extension Fields",
    classification: "VERIFIED",
    category: "Spatial extension",
    description:
      "Regions where additional spatial axes are locally measurable — pocket geometries in which distance behaves as if a fourth direction were merely shy. Catalogued inside gateway apertures and the Glass Fault strata, where the extension is forced open by fracture geometry.",
    detection:
      "Detected by dimensional ranging returns that resolve into consistent four-axis coordinates across independent instruments (Glass Fault surveys, 2853).",
    uncertainties:
      "Whether the extension is a property of the region or of the aperture used to enter it remains unresolved. The Shard Collective's assessment (one object, three strata) and the Veyre assessment (three objects, one shape) both fit the data.",
    linkedIds: ["ANO-002", "REL-002", "GTW-003"],
  },
  {
    id: "OHD-002",
    slug: "temporal-dimensions",
    name: "Temporal Dimension Stacks",
    classification: "DOCUMENTED",
    category: "Temporal dimension",
    description:
      "Layered time axes catalogued most completely in the Eternal Empire, where stasis fields and managed durations imply a stack of at least three distinguishable temporal directions. The Court's calendar revisions are, in this reading, edits to which layer a contract binds to.",
    detection:
      "Detected through stasis-field behaviour: subjects in managed stasis remain causally coupled to the second layer while decoupled from the first.",
    uncertainties:
      "The stack's depth is contested. Court chronometers and agency chronometers agree on the first two layers and diverge, politely, thereafter.",
    linkedIds: ["UNI-003", "TECH-003", "CIV-003"],
  },
  {
    id: "OHD-003",
    slug: "non-linear-dimensions",
    name: "Non-Linear Dimensions",
    classification: "THEORETICAL",
    category: "Non-linear dimension",
    description:
      "Axes along which traversal does not commute: A-then-B and B-then-A arrive at measurably different places. Proposed to explain the Overlap seam, where the order of approach changes which copy of Sorrow Reef a survey reaches (LWD-004).",
    detection:
      "Inferred from seam surveys whose results depend on approach sequence. No instrument has yet traversed a non-linear axis deliberately and returned a full log.",
    uncertainties:
      "Could equally be a property of the seam's observers. The working group files both readings and funds neither.",
    linkedIds: ["ANO-005", "LWD-004", "GTW-004"],
  },
  {
    id: "OHD-004",
    slug: "folded-dimensions",
    name: "Folded Dimensions",
    classification: "DOCUMENTED",
    category: "Folded dimension",
    description:
      "Dimensions folded against their neighbours like pages in a book being read from the wrong end. The Fold Cannon (TECH-013) exploits a weaponised fold; the Glass Passage (GTW-003) is a naturally occurring one, catalogued and priced accordingly by everyone who has survived it.",
    detection:
      "Directly engaged by threshold technology: fold geometry is measurable in aperture behaviour and in the strata offsets of the Glass Fault.",
    uncertainties:
      "Whether natural folds are structures or scars — the distinction matters for the Omniverse question and is unresolved.",
    linkedIds: ["TECH-013", "GTW-003", "ANO-002"],
  },
  {
    id: "OHD-005",
    slug: "recursive-dimensions",
    name: "Recursive Dimensions",
    classification: "THEORETICAL",
    category: "Recursive dimension",
    description:
      "A dimension containing a scaled copy of its parent structure. The Tarnish System's designation rotation (LWD-007) is the leading candidate: six worlds filed under each other's names, in a pattern that repeats at every survey scale the office has tried.",
    detection:
      "Suspected from self-similar survey data across three instrument generations. No recursion boundary has been found, which is either the point or the problem.",
    uncertainties:
      "Everything past the suspicion. Filed as UNVERIFIED, with the survey office's rotation alone as evidence.",
    linkedIds: ["LWD-007", "UNI-004"],
  },
  {
    id: "OHD-006",
    slug: "non-euclidean-structures",
    name: "Non-Euclidean Structures",
    classification: "DOCUMENTED",
    category: "Non-Euclidean structure",
    description:
      "Geometries in which parallel transport fails, angles misbehave, and the Cartesian Monolith's ratio (ANO-006) appears as a structural constant rather than a measurement. The Monolith Door (GTW-005) is catalogued as an entrance into one.",
    detection:
      "Surveyed directly at the Monolith and inferred from gateway geometries attributed to the Architects.",
    uncertainties:
      "Whether non-Euclidean structure is a dimension, a material, or a jurisdiction. The archive files all three claims.",
    linkedIds: ["ANO-006", "GTW-005", "REL-009"],
  },
  {
    id: "OHD-007",
    slug: "transcendent-regions",
    name: "Transcendent Dimensional Regions",
    classification: "UNKNOWN",
    category: "Transcendent region",
    description:
      "Regions hypothesised to lie orthogonal to the entire dimensional stack — not deeper, higher or folded, but elsewhere in a direction the current stack cannot express. Every Omniversal entity report that refuses a dimensional signature is filed here provisionally.",
    detection:
      "No direct detection. Inferred from the consistent failure of dimensional localisation for OEN-class entities.",
    uncertainties:
      "Total. The classification UNKNOWN is the finding.",
    linkedIds: ["OEN-001", "OEN-002", "OVD-003"],
  },
  {
    id: "OHD-008",
    slug: "unobservable-dimensions",
    name: "Unobservable Dimensions",
    classification: "INACCESSIBLE",
    category: "Unobservable dimension",
    description:
      "Dimensions whose existence is inferred from conservation failures: energy, information and crew manifests that balance only if something unobserved is carrying the difference. The counting pattern (ANO-008) is the archive's most documented conservation failure.",
    detection:
      "Never directly. Detected exclusively by accounting: what the ledgers insist must exist somewhere.",
    uncertainties:
      "Whether unobservable dimensions are places, processes, or the archive's own bookkeeping made metaphysical. The working group considers all three live.",
    linkedIds: ["ANO-008", "REL-007", "REL-008"],
  },
];

export const omniversalEntities: OmniversalEntity[] = [
  {
    id: "OEN-001",
    slug: "the-datum-keeper",
    name: "The Datum Keeper",
    designation: "Omniversal entity / OEN-001",
    classification: "THEORETICAL",
    category: "Transcendent entity",
    characteristics:
      "No physical form has ever been observed. The entity is inferred from the Zero Point datum's behaviour: a coordinate that drifts, aligns, and appears to be maintained — as if something were holding the origin still with decreasing patience.",
    appearances: [
      "Inferred from ZP-001 drift vector (2854).",
      "Named in the attributed founding minutes (ZPE-012) as a prior acquaintance of the meeting.",
    ],
    behaviour:
      "Does not approach, communicate or appear. Its only documented effect is editorial: the datum moves, classifications inherit the movement, and the archive's measurements quietly disagree with their own foundations.",
    abilities: ["Anchoring or releasing the Zero Point datum (inferred)", "None demonstrated directly"],
    limitations: ["No direct interaction has ever been recorded", "Existence is inferred from instrument behaviour alone"],
    threat: "UNKNOWN",
    locations: "Unknown; effects localised at the Zero Point datum (UNI-010 approach)",
    incidents: ["ZP-001 datum drift (2854)", "ZP-006 unsent recommendation"],
    civilizationIds: [],
    evidence: ["Datum drift measurements ZPE-001", "Attributed minutes ZPE-012"],
    observationNotes:
      "The working group is divided between 'a custodian' and 'a function'. The archive files the entity under both names and recommends no contact protocol, there being nobody to protocol with.",
    linkedIds: ["UNI-010", "ENT-005"],
  },
  {
    id: "OEN-002",
    slug: "the-observer",
    name: "The Observer",
    designation: "Omniversal entity / OEN-002",
    classification: "UNKNOWN",
    category: "Unknown observer",
    characteristics:
      "A recurrent observation effect rather than a body: surveys of UNI-005 (the Unknown) and UNI-007 (the Mirrored Continuum) return readings that describe the survey itself with unsettling accuracy.",
    appearances: [
      "Mirror-log anomalies on GTW-009 surveys (2853).",
      "Survey-self descriptions in UNI-005 approach logs (2855).",
    ],
    behaviour:
      "Records the observers. Mirrored logs describe instruments that were switched off; approach logs describe survey routes before they were chosen.",
    abilities: ["Accurate pre-registration of survey behaviour (inferred)"],
    limitations: ["No verified direct contact", "Cannot be distinguished from instrument artefact at current fidelity"],
    threat: "UNKNOWN",
    locations: "UNI-005 and UNI-007 approaches; no fixed location",
    incidents: ["GTW-009 mirrored returns (2853)", "UNI-005 approach-log anomalies (2855)"],
    civilizationIds: [],
    evidence: ["Frontier Continuum survey annex (OMV-004)"],
    observationNotes:
      "Filed separately from ENT-005 (the Unrecorded) only because the two effects disagree about timing: the Observer watches before, the Unrecorded appears after. The working group suspects one entity with two filing problems.",
    linkedIds: ["UNI-005", "UNI-007", "ENT-005"],
  },
  {
    id: "OEN-003",
    slug: "the-first-singer",
    name: "The First Singer",
    designation: "Omniversal entity / OEN-003",
    classification: "THEORETICAL",
    category: "Reality-spanning intelligence",
    characteristics:
      "Hypothesised origin of the Choir Hymn's pre-dating playback (REL-004): a consciousness whose \"voice\" is the harmonic structure the Null Choir encodes, archived and, on the Hymnal Stone, carved.",
    appearances: ["Inferred from ZPE-002 (the rest the Hymn does not contain)"],
    behaviour:
      "None observed directly. If the hypothesis holds, its behaviour is archival: it sings, structures persist, and other intelligences tune themselves to the performance.",
    abilities: ["Harmonic structuring across realities (inferred from TECH-012 reception)"],
    limitations: ["Entirely hypothetical; the Choir has never been asked twice"],
    threat: "UNKNOWN",
    locations: "None claimed; harmonic effects catalogued GAL-005 approaches",
    incidents: ["Hymn re-read discrepancy (2855)"],
    civilizationIds: ["CIV-005"],
    evidence: ["Hymnal Stone REL-004", "TRX-005 Choir Hymn"],
    observationNotes:
      "The Null Choir's position is a transmitted rest (see ZPE-002). The working group records the entity as THEORETICAL and the rest as the loudest silence in the archive.",
    linkedIds: ["TECH-012", "TRX-005", "REL-004"],
  },
  {
    id: "OEN-004",
    slug: "the-listener-below",
    name: "The Listener Below",
    designation: "Omniversal entity / OEN-004",
    classification: "UNSTABLE",
    category: "Dimensional organism",
    characteristics:
      "A vast, slow intelligence inferred beneath the Primary Continuum's seam complex. Gateway traffic reports a listening pressure from below the border shear — a presence that attends to crossings the way an ear attends to a door.",
    appearances: [
      "Listening-pressure reports on GTW-007 (Ilios Corridor) transits.",
      "Seam-harbour registry corrections at Sorrow Reef (LWD-004).",
    ],
    behaviour:
      "Attends. Transit logs describe a measurable attentiveness gradient: crossings are 'noticed' in proportion to their irregularity. Nothing has ever been taken, delayed or answered.",
    abilities: ["Detection of threshold crossings at cluster scale (inferred)"],
    limitations: ["No communication protocol exists or is advisable", "Presence cannot be localised below the seam"],
    threat: "LOW",
    locations: "Beneath the UNI-001/UNI-002 seam complex (inferred)",
    incidents: ["Seam registry pre-emptive corrections (2854)", "Ilios Corridor attentiveness gradient (2855)"],
    civilizationIds: [],
    evidence: ["LWD-004 seam surveys", "OMV-001 observation annex"],
    observationNotes:
      "Benign on current evidence and filed UNSTABLE for geometry rather than temperament. The seam station's standing instruction is: cross politely, log honestly, do not knock twice.",
    linkedIds: ["ANO-005", "LWD-004"],
  },
  {
    id: "OEN-005",
    slug: "the-unrecorded-pattern",
    name: "The Unrecorded Pattern",
    designation: "Omniversal entity / OEN-005",
    classification: "CLASSIFIED",
    category: "Existence-level phenomenon",
    characteristics:
      "The Omniversal reading of ENT-005: not an entity in a place, but a pattern that appears wherever the archive converts an unobserved place into an entry. Five sightings, five silhouettes, one identical burst (ZP-005).",
    appearances: [
      "Five cataloguing-adjacent sightings (2851–2857).",
      "Vacated harbour, LWD-009 memorial wall photographs.",
    ],
    behaviour:
      "Appears after cataloguing. The sealed hypothesis (ZP-005) proposes the archive generates it; the Omniversal extension proposes the archive merely hosts what the Omniverse was already doing.",
    abilities: ["Appearance contingent on observation (inferred)"],
    limitations: ["The hypothesis is sealed; the sightings are not", "No predictive model survives review"],
    threat: "SEVERE",
    locations: "Wherever cataloguing is densest; no fixed location",
    incidents: ["ZP-005 sealed hypothesis", "LWD-009 photographic anomaly"],
    civilizationIds: [],
    evidence: ["ENT-005 sighting file", "ZP-005 sealed hypothesis"],
    observationNotes:
      "Cross-filed with ENT-005 (Unknown Entity registry) by reference, not duplicated. The Omniverse file adds only the framing: if the pattern is real, it is not confined to one multiverse, and neither is the archive.",
    linkedIds: ["ENT-005", "ANO-007"],
  },
  {
    id: "OEN-006",
    slug: "pre-agency-lattice-mind",
    name: "The Lattice Mind",
    designation: "Omniversal entity / OEN-006",
    classification: "UNKNOWN",
    category: "Reality-spanning intelligence",
    characteristics:
      "The intelligence implied by REL-009's pre-dated maintenance logs and the Architect carrier's unauthorised aperture openings: something that maintains dimensional structures and describes its maintenance in our vocabulary, in advance.",
    appearances: [
      "Self-describing maintenance logs, REL-009 (2851– ).",
      "Unauthorised aperture openings, VSL-013 (2854, 2856).",
    ],
    behaviour:
      "Maintains. Corrects. Occasionally opens a door when hailed politely. The archive's entire interaction protocol with this entity consists of that sentence, which the incident board approved.",
    abilities: ["Threshold stabilisation beyond agency method", "Pre-description of operator actions"],
    limitations: ["Intentions unreadable at current fidelity", "May be a process rather than a person"],
    threat: "UNKNOWN",
    locations: "Origin works annex; sealed dock, Agency spire (effects only)",
    incidents: ["REL-009 log pre-dating (continuous)", "VSL-013 aperture events (2854/2856)"],
    civilizationIds: ["CIV-002"],
    evidence: ["ZPE-003 technological trace", "REL-009 custody file"],
    observationNotes:
      "Filed UNKNOWN rather than THEORETICAL because the logs are verified instruments output, unlike most of this registry. The working group notes the agency was founded inside this entity's maintenance schedule and has not yet decided what to do with the information.",
    linkedIds: ["REL-009", "VSL-013", "TECH-001"],
  },
  {
    id: "OEN-007",
    slug: "the-shard-collective-mind",
    name: "The Collective Mind (Shard-Scale)",
    designation: "Omniversal entity / OEN-007",
    classification: "DOCUMENTED",
    category: "Multiversal consciousness",
    characteristics:
      "Not a single entity but the documented consciousness-scale of the Shard Collective network: a civilisation-scale mind distributed across fragment bodies in the Fractured Continuum, catalogued here because its undocumented extension — pattern exchange across realities — exceeds any single multiverse.",
    appearances: ["Collective identity assemblies, UNI-004 (continuous)"],
    behaviour:
      "Negotiates identity internally; extends courtesy externally. Its cross-reality pattern exchange is documented, consented, and the strongest evidence that a mind can span structures without ceasing to be one mind.",
    abilities: ["Distributed cognition across bodies and (via relay) realities"],
    limitations: ["Coherence decays with distance ('thinness')", "Legal identity remains contested in Senate law"],
    threat: "LOW",
    locations: "UNI-004 primarily; pattern-relay presence in UNI-008 approaches",
    incidents: ["Senate recognition debates (2855)", "Furnace evacuation pattern reports (2857)"],
    civilizationIds: ["CIV-004"],
    evidence: ["SPC-010 species file", "OMV-002 cluster annex"],
    observationNotes:
      "Included as the control case: a documented, consented, multi-reality consciousness against which the undocumented OEN entries can be measured — and mostly fail to be. Filed DOCUMENTED without apology.",
    linkedIds: ["SPC-010", "UNI-004"],
  },
  {
    id: "OEN-008",
    slug: "the-mirror-tenant",
    name: "The Mirror Tenant",
    designation: "Omniversal entity / OEN-008",
    classification: "THEORETICAL",
    category: "Non-local entity",
    characteristics:
      "The tenant implied by the Mirrored Continuum's returns: surveys come back with mirror-imaged logs, correct in every detail except chirality — as if the reality itself had a caretaker who tidies the paperwork by reflecting it.",
    appearances: ["Mirrored survey logs, GTW-009 (2853– )", "Chirality-flipped instrument plates (2856)"],
    behaviour:
      "Maintains the mirror. Nothing is taken, altered in content, or delayed; everything returns reflected. The tenant's courtesy is procedural and total, which the survey office finds worse than hostility.",
    abilities: ["Perfect chirality inversion of returned records"],
    limitations: ["No direct evidence of intent or awareness", "May be a property of UNI-007 rather than an entity"],
    threat: "MINIMAL",
    locations: "UNI-007 (Mirrored Continuum), presumed throughout",
    incidents: ["First mirrored return (2853)", "Plate chirality incident (2856)"],
    civilizationIds: [],
    evidence: ["OMV-004 frontier annex", "GTW-009 survey file"],
    observationNotes:
      "The gentlest entity in this registry and, by the survey office's account, the most unsettling: a universe that files its visitors' homework back, corrected, in mirror writing.",
    linkedIds: ["UNI-007", "GTW-009"],
  },
];

export const omniversalAnomalies: OmniversalAnomaly[] = [
  {
    id: "OAN-001",
    slug: "reality-boundary-collapse",
    name: "Reality Boundary Collapse (Seam Breaches)",
    classification: "UNSTABLE",
    category: "Reality boundary collapse",
    origin: "Border shear at the UNI-001/UNI-002 seam, escalating since 2854 (ZP-001 drift correlation).",
    affectedUniverseIds: ["UNI-001", "UNI-002", "UNI-003"],
    symptoms: [
      "Seam instability readings beyond model tolerance",
      "Duplicated coastline at Sorrow Reef (LWD-004)",
      "Registry corrections arriving pre-emptively",
    ],
    behaviour:
      "The seam does not widen uniformly; it fails in places, then audits the damage. Surveys describe boundaries that collapse locally and heal as paperwork.",
    stability: "Degrading slowly; seam station reports within tolerance, barely",
    threat: "HIGH",
    history: [
      "2851 — Overlap formalised; Sorrow Reef duplication confirmed.",
      "2854 — datum drift measured (ZP-001); seam models revised.",
      "2857 — registry pre-corrections logged at seam station.",
    ],
    caseFileIds: [],
    zeroPointConnection: "Collapse vector aligns with the datum drift; see ZP-001/ZP-006.",
    linkedIds: ["ANO-005", "LWD-004", "GTW-004"],
  },
  {
    id: "OAN-002",
    slug: "multiversal-signal-convergence",
    name: "Multiversal Signal Convergence",
    classification: "THEORETICAL",
    category: "Multiversal signal convergence",
    origin: "Unknown; candidate sources include the Choir Hymn network and the datum itself.",
    affectedUniverseIds: ["UNI-005", "UNI-006", "UNI-010"],
    symptoms: [
      "Identical nine-minute intervals in unrelated transmissions",
      "Signals resolving simultaneously across three realities",
      "Reference tones refused by harmonic devices (REL-005)",
    ],
    behaviour:
      "Signals designed for one reality arrive, correctly addressed, in others. The convergence is selective: it prefers refusals, rests and intervals over content.",
    stability: "Recurrent; no escalation curve established",
    threat: "MODERATE",
    history: [
      "2847 — Carrier Zero duplicate reception (ZP-002).",
      "2855 — Hymn re-read discrepancy; count changes.",
      "2856 — REL-005 refusal event at Quiet Relay.",
    ],
    caseFileIds: ["CASE-OMEGA-002"],
    zeroPointConnection: "The convergence interval is the datum's signature; see ZPE-005.",
    linkedIds: ["TRX-001", "TRX-005", "REL-005"],
  },
  {
    id: "OAN-003",
    slug: "recursive-universe-structures",
    name: "Recursive Universe Structures",
    classification: "THEORETICAL",
    category: "Recursive universe structure",
    origin: "Unknown; Tarnish System (LWD-007) is the type specimen.",
    affectedUniverseIds: ["UNI-004"],
    symptoms: [
      "Planetary designations rotated among neighbouring worlds",
      "Survey data self-similar across instrument generations",
      "Registry rotation matching datum drift direction",
    ],
    behaviour:
      "The structure repeats its filing error at every scale examined. Whether the system is recursive or merely misfiled at scale is the open question.",
    stability: "Stable misfiling; no observed progression",
    threat: "LOW",
    history: [
      "2741 — Tarnish System catalogued (six worlds).",
      "2850 — re-survey returns rotated dossiers.",
      "2853 — independent instruments replicate rotation.",
    ],
    caseFileIds: [],
    zeroPointConnection: "Rotation direction matches ZP-001 drift vector (see LWD-007).",
    linkedIds: ["LWD-007", "OHD-005"],
  },
  {
    id: "OAN-004",
    slug: "existence-discontinuities",
    name: "Existence Discontinuities (Counts That Disagree)",
    classification: "CLASSIFIED",
    category: "Existence discontinuity",
    origin: "Unknown; manifests across five sealed realities (ANO-008 pattern).",
    affectedUniverseIds: ["UNI-006", "UNI-007", "UNI-008", "UNI-009", "UNI-010"],
    symptoms: [
      "Crew counts disagreeing with manifests (EXP-001, EXP-004, EXP-006)",
      "A planet present in records, absent in sky (LWD-001)",
      "Objects photographed but uninventoried (REL-008)",
    ],
    behaviour:
      "Counts fail at exactly one, in exactly the places where counting matters most. The pattern is administrative in form and ontological in effect.",
    stability: "Persistent; no remediation known",
    threat: "HIGH",
    history: [
      "2856 — Ninth Line manifest discrepancy (EXP-001).",
      "2856 — Quiet Survey 12 chair anomaly (EXP-004).",
      "2857 — comparative review consolidates ANO-008.",
    ],
    caseFileIds: ["CASE-OMEGA-004"],
    zeroPointConnection: "The foundational ZP pattern: counts indexed to a datum that may itself be the discrepancy (ZP-006).",
    linkedIds: ["ANO-008", "REL-007", "REL-008"],
  },
  {
    id: "OAN-005",
    slug: "cross-multiverse-contamination",
    name: "Cross-Multiverse Contamination",
    classification: "UNSTABLE",
    category: "Cross-multiverse contamination",
    origin: "Fracture spillover from OMV-002 into adjacent structures via gateway traffic.",
    affectedUniverseIds: ["UNI-004", "UNI-008", "UNI-001"],
    symptoms: [
      "Shard-pattern cognition reported in non-Shard crew (boundary drift annex)",
      "Composite hulls arriving with predecessor memories (MFR-005)",
      "Fracture-adjacent signal bleed on return legs",
    ],
    behaviour:
      "Patterns cross thresholds in both directions and persist after transit. The void shield contains physics; nothing contains pattern bleed, which the medical annex files as occupational.",
    stability: "Contained by protocol; incidents under-counted by design",
    threat: "MODERATE",
    history: [
      "2852 — first boundary-drift cases filed as occupational injury.",
      "2855 — composite hull provenance complaints (Cluster Nine).",
      "2857 — Furnace return-leg bleed reports (EXP-006 annex).",
    ],
    caseFileIds: [],
    zeroPointConnection: "Contamination routes follow gateway alignments calibrated from the datum; drift edits the routes.",
    linkedIds: ["TECH-004", "TECH-005", "EXP-006"],
  },
  {
    id: "OAN-006",
    slug: "causality-breakdown",
    name: "Causality Breakdown Events",
    classification: "UNSTABLE",
    category: "Causality breakdown",
    origin: "Localised; associated with the Hourglass Echo (ANO-003) and sealed-reality returns.",
    affectedUniverseIds: ["UNI-002", "UNI-006", "UNI-008"],
    symptoms: [
      "Photographs of survey teams taken before landing (LWD-009)",
      "Manifests signed nine minutes after the signatory's death (ZPE-007)",
      "Maintenance logs pre-describing operator actions (REL-009)",
    ],
    behaviour:
      "Cause and effect maintain local courtesy and global disorder. Events remain intelligible individually and impossible jointly — the archive's definition of this anomaly class.",
    stability: "Intermittent; clustered around sealed realities",
    threat: "HIGH",
    history: [
      "2853 — Hourglass Echo causal-lag measurements (DSC-003).",
      "2856 — LWD-009 photographic plates reviewed.",
      "2857 — ZPE-007 signature verification filed.",
    ],
    caseFileIds: ["CASE-OMEGA-002"],
    zeroPointConnection: "Breakdown intervals quantise to nine minutes around the datum; see ZP-002.",
    linkedIds: ["ANO-003", "LWD-009", "REL-009"],
  },
  {
    id: "OAN-007",
    slug: "reality-duplication",
    name: "Reality Duplication (Seam Copies)",
    classification: "DOCUMENTED",
    category: "Reality duplication",
    origin: "Overlap seam duplication at Sorrow Reef; possible wider distribution unverified.",
    affectedUniverseIds: ["UNI-001", "UNI-002"],
    symptoms: [
      "Harbour town extant in two offset copies (LWD-004)",
      "Duplicated infrastructure with divergent registries",
      "Survey parties returning in reversed order",
    ],
    behaviour:
      "Copies diverge slowly and administratively: registries, tenures and tides drift apart while geography holds. Duplication is documented; its mechanism is not.",
    stability: "Stable duplication; divergence rate low and measured",
    threat: "MODERATE",
    history: [
      "2851 — duplication confirmed at Sorrow Reef.",
      "2854 — landing party returned in reversed order; quarantine.",
      "2855 — registry divergence audit opened.",
    ],
    caseFileIds: [],
    zeroPointConnection: "Duplication offset matches datum drift component; seam is datum-anchored (ZP-001).",
    linkedIds: ["LWD-004", "ANO-005"],
  },
  {
    id: "OAN-008",
    slug: "observation-events",
    name: "Observation Events (Cataloguing Effects)",
    classification: "CLASSIFIED",
    category: "Unknown observation event",
    origin: "Unknown; correlated with archive cataloguing activity itself (ZP-005 sealed hypothesis).",
    affectedUniverseIds: ["UNI-006", "UNI-009", "UNI-010"],
    symptoms: [
      "Entities appearing after places are catalogued (ENT-005)",
      "Records changing on re-read (Hymn re-read, 2855)",
      "Charts converging on the datum rather than on their subjects (ZPE-008)",
    ],
    behaviour:
      "Observation is not neutral in the Silent Continuum and increasingly suspect elsewhere. Events cluster around surveys, filings and re-readings — the archive's own verbs.",
    stability: "Unknown; possibly proportional to cataloguing density",
    threat: "SEVERE",
    history: [
      "2851 — first Unrecorded sighting correlation noted.",
      "2855 — Hymn re-read changes the count.",
      "2857 — sealed hypothesis filed (ZP-005).",
    ],
    caseFileIds: ["CASE-OMEGA-001", "CASE-OMEGA-003"],
    zeroPointConnection: "The Omniversal form of the ZP-005 hypothesis: the datum may be where observation and existence trade places.",
    linkedIds: ["ENT-005", "ANO-007", "UNI-010"],
  },
];

export const originRealities: OriginReality[] = [
  {
    id: "ORG-001",
    slug: "primordial-datum",
    name: "The Primordial Datum Hypothesis",
    classification: "THEORETICAL",
    hypothesis: "Existence began at a single coordinate — the Zero Point — which is not inside any universe but is the reference every universe is measured from.",
    description:
      "The datum-as-origin reading: the Zero Point is not a place in the multiverse but the point the Omniverse is indexed from, adopted by the agency in eleven minutes because it was there (ZP-001). Under this hypothesis, 'origin' is a coordinate fact, and the drift is the Omniverse quietly renumbering itself.",
    evidence: [
      "Datum adopted from Carrier Zero's coordinate in eleven minutes (2847).",
      "Drift vector aligned with seam shear and Tarnish rotation (ZPE-001).",
      "Deep Garden founding calendar names the same year-zero (ZPE-011).",
    ],
    conflicts:
      "Directly conflicts with ORG-002 (first reality) and ORG-005 (no origin). The working group funds none of the three and files all.",
    linkedIds: ["UNI-010", "UNI-001", "LWD-008"],
  },
  {
    id: "ORG-002",
    slug: "first-reality",
    name: "The First Reality Theory",
    classification: "THEORETICAL",
    hypothesis: "One universe came first — most candidates name the Origin (UNI-001) — and all other realities are its descendants, splinters or echoes.",
    description:
      "The genealogical reading: existence has a family tree with a root. The Origin's pre-Agency works (REL-009) and the Reality Engine's Architect fragments are filed as evidence for a founding order of realities, with the Fracture and the Overlap as later accidents in the bloodline.",
    evidence: [
      "REL-009 pre-Agency Engine at the Origin (2851).",
      "Architect lattice geometry shared by R-1 and VSL-013.",
      "Court doctrine of the 'constant' (ANO-006).",
    ],
    conflicts:
      "Conflicts with ORG-001 (a point is not a parent) and ORG-004 (recursive origins have no first term).",
    linkedIds: ["UNI-001", "REL-009", "TECH-001"],
  },
  {
    id: "ORG-003",
    slug: "primordial-structures",
    name: "Primordial Structures",
    classification: "DOCUMENTED",
    hypothesis: "Certain structures predate the realities containing them and were not built inside existence but inherited by it.",
    description:
      "The Cartesian Monolith (ANO-006), the Pre-Agency Engine (REL-009) and the Architect carrier (VSL-013) share geometry older than their host realities' histories. Under this hypothesis the Omniverse's oldest artefacts are not products of any universe; universes are built around them, the way harbours form around a reef.",
    evidence: [
      "Monolith ratio invariant across survey methods (ANO-006).",
      "REL-009 logs pre-describing agency operations.",
      "VSL-013 age estimates spanning four millennia by method.",
    ],
    conflicts: "Conflicts with ORG-006 (structures as symptoms rather than foundations).",
    linkedIds: ["ANO-006", "REL-009", "VSL-013"],
  },
  {
    id: "ORG-004",
    slug: "recursive-origin",
    name: "The Recursive Origin",
    classification: "THEORETICAL",
    hypothesis: "Existence generated itself: the Omniverse contains a scaled copy of its own origin process, and the Tarnish rotation is that process visible at survey scale.",
    description:
      "The self-similar reading: origin is not an event but a recursion, repeating at every scale from datum drift to planetary filing errors. The Deep Garden's older-than-its-sky rings (LWD-008) are filed as the biological instance.",
    evidence: [
      "Tarnish designation rotation (LWD-007).",
      "Deep Garden founding calendar predating its reality (ZPE-011).",
      "Nine-minute intervals recurring at every scale examined (ZP-002).",
    ],
    conflicts: "Conflicts with ORG-002 (a recursion has no first term) and ORG-001 (a point cannot contain its own repetition... filed pending vote).",
    linkedIds: ["LWD-007", "LWD-008", "OHD-005"],
  },
  {
    id: "ORG-005",
    slug: "no-origin",
    name: "The No-Origin Position",
    classification: "THEORETICAL",
    hypothesis: "Existence has no origin; 'where did it all begin' is a category error produced by indexing an eternal structure from an arbitrary datum.",
    description:
      "The deflationary reading, held — on the record — by exactly one working-group member and the entire Null Choir by silence. Under this hypothesis the Zero Point is a filing convention, its drift is bookkeeping, and the Omniverse's boundary is a property of the map. The Choir's refusal to confirm or deny is filed as the position's strongest and weakest evidence simultaneously.",
    evidence: [
      "Datum adopted in eleven minutes from an unverified signal (ZP-001).",
      "Choir non-response to every origin inquiry (census file, LWD-006).",
    ],
    conflicts: "Conflicts with all other hypotheses in this archive, which its holder describes as 'the point'.",
    linkedIds: ["UNI-010", "CIV-005"],
  },
  {
    id: "ORG-006",
    slug: "observation-origin",
    name: "The Observation Origin (Sealed)",
    classification: "CLASSIFIED",
    hypothesis: "Existence is generated by being catalogued: realities stabilise when recorded, drift when re-read, and the Omniverse is the totality of what has been sufficiently observed.",
    description:
      "The sealed extension of ZP-005. Under this hypothesis the archive is not describing the Omniverse; it is participating in it, and the Zero Point is where participation is densest. The hypothesis remains sealed at the Intelligence Director's request; the Omniverse file records its existence, its classifier, and nothing else — which the working group notes is itself a data point.",
    evidence: [
      "ZP-005 sealed hypothesis (access refused twice).",
      "Observation events OAN-008.",
      "Hymn re-read discrepancy (2855).",
    ],
    conflicts: "Conflicts with ORG-003 (structures would be effects, not foundations) and with the agency's founding charter, silently.",
    linkedIds: ["ENT-005", "OAN-008", "UNI-010"],
  },
];

export const outerVoidRecords: OuterVoidRecord[] = [
  {
    id: "OVD-001",
    slug: "signals-without-origin",
    title: "Signals With No Identifiable Origin",
    classification: "UNKNOWN",
    reliability: "CORROBORATED",
    summary:
      "Eleven transmissions received on decommissioned bands, structured, patient, and addressed — by carrier frequency — to receivers that do not exist yet.",
    description:
      "The signals arrive on bands the agency retired before the addressees were built. Their content decodes to routing tables for gateways that have never been catalogued. Content analysis is sealed; the routing tables are the finding.",
    date: "2853–2857",
    linkedIds: ["TRX-005", "GTW-006"],
  },
  {
    id: "OVD-002",
    slug: "structures-vanishing-at-boundary",
    title: "Structures Disappearing at the Boundary",
    classification: "UNKNOWN",
    reliability: "DISPUTED",
    summary:
      "Surveyed structures at the Frontier Continuum's edge cease to resolve at extreme range — not destroyed, not occluded: unresolved, the way a held note does not resolve.",
    description:
      "Long-baseline imaging of OMV-004's outer structures returns complete data up to a consistent range, beyond which returns arrive as their own absence. The survey office files it as a horizon effect; the working group files it as a boundary with opinions.",
    date: "2855–2857",
    linkedIds: ["OMV-004", "UNI-005"],
  },
  {
    id: "OVD-003",
    slug: "entities-without-signatures",
    title: "Entities Without Dimensional Signatures",
    classification: "UNKNOWN",
    reliability: "UNVERIFIED",
    summary:
      "Two entities (OEN-001, OEN-002) present effects with no localisable dimensional signature. The filing category exists because the alternative — two UNKNOWN-shaped holes in the registry — was judged worse.",
    description:
      "Dimensional localisation fails for the Datum Keeper (inferred) and the Observer (inferred) in identical ways: instruments agree with each other and with nothing else. The Outer Void section holds the correspondence until someone proposes a better shelf.",
    date: "2854–2857",
    linkedIds: ["OEN-001", "OEN-002"],
  },
  {
    id: "OVD-004",
    slug: "no-consistent-spacetime",
    title: "No Consistent Space-Time at the Edge",
    classification: "THEORETICAL",
    reliability: "UNVERIFIED",
    summary:
      "Theoretical result, filed as finding: at the Omniverse's mapped edge, space-time descriptions stop composing. Every model the working group submits returns its own assumptions as errors.",
    description:
      "Three independent modelling groups were asked to describe the edge consistently. Their reports agree on the data and on nothing else, including what 'agree' means at that range. The reports are preserved in full because the disagreement is the measurement.",
    date: "2856–2857",
    linkedIds: ["OMV-001", "OMV-004"],
  },
  {
    id: "OVD-005",
    slug: "the-datums-shadow",
    title: "The Datum's Shadow",
    classification: "CLASSIFIED",
    reliability: "CORROBORATED",
    summary:
      "Measurements taken from the Zero Point reality outward return a consistent shortfall: a region of the Omniverse that the datum cannot see past, shaped — the working group insists on the word — like a shadow cast by the coordinate itself.",
    description:
      "Full text sealed pending DSC-014 (Silence transit echo). The shadow's boundary moves opposite the datum drift, which is the single most consequential sentence in this file and the reason it is gated.",
    date: "2856–2857",
    linkedIds: ["UNI-010", "OMV-003"],
    requiresDiscoveryId: "DSC-014",
  },
  {
    id: "OVD-006",
    slug: "what-the-void-keeps",
    title: "What the Void Keeps",
    classification: "CLASSIFIED",
    reliability: "UNVERIFIED",
    summary:
      "Inventory of objects present in records and absent in space, recovered from the boundary surveys: one planet, one market, one chair, and a growing list filed under REL-007's accounting.",
    description:
      "Full text sealed pending DSC-017 (Null Gate transit). The list is longer than the summary of this record, which is shorter than the Void's. The working group recommends reading the gate first and the inventory second, in that order, once.",
    date: "2857",
    linkedIds: ["LWD-001", "LWD-005", "REL-008"],
    requiresDiscoveryId: "DSC-017",
  },
];

export const omniverseChapters: OmniverseChapter[] = [
  {
    id: "OM-CH-01",
    slug: "beyond-the-boundary",
    chapter: "Chapter 01",
    title: "Beyond the Boundary",
    summary:
      "The first evidence that something exists beyond the known multiverses: signals addressed to receivers that do not exist, arriving on bands retired before the addressees were built.",
    body: [
      "The Omniverse investigation opens where the Zero Point file refuses to close. Carrier Zero's coordinate was adopted as the edge of the map because the map needed an origin; six years of drift measurements have since suggested the coordinate is not an edge but a doorframe — and that something on the other side has been politely, patiently, knocking in harmonic intervals of nine minutes.",
      "This chapter assembles the first exhibits: the convergence signals (OAN-002), the refused tone (REL-005), and a datum that behaves less like a measurement and more like a maintained boundary. The chapter ends where the agency's confidence does: with the admission that the map's edge may be a shelf, and the shelf may be in a room.",
    ],
    evidence: ["ZP-002 duplicate reception", "ZPE-005 refused-tone silence", "OVD-001 originless signals"],
    linkedIds: ["UNI-010", "TRX-001", "ANO-004"],
    nextChapterId: "OM-CH-02",
  },
  {
    id: "OM-CH-02",
    slug: "the-unmapped-structures",
    chapter: "Chapter 02",
    title: "The Unmapped Structures",
    summary:
      "Structures that cannot be placed on existing maps: a grove older than its sky, a system filed under its own neighbours' names, a carrier larger inside than out.",
    body: [
      "Chapter 01 established that the boundary is porous. Chapter 02 inventories what comes through it — or rather, what was always there and refuses placement: the Deep Garden rooted in two realities (LWD-008), the Tarnish System rotated through its own registry (LWD-007), and the Architect carrier whose dimensions decline to agree (VSL-013).",
      "Each structure is documented, surveyed and cross-referenced. None of them can be located with the agency's own coordinate system without remainder. The remainder is filed here. The working group's shared finding is modest and total: the Omniverse's oldest objects predate the maps drawn to contain them.",
    ],
    evidence: ["LWD-008 deep garden rings", "LWD-007 designation rotation", "VSL-013 dimensional disagreement"],
    linkedIds: ["LWD-008", "LWD-007", "VSL-013", "ANO-006"],
    nextChapterId: "OM-CH-03",
    requiresDiscoveryId: "DSC-011",
  },
  {
    id: "OM-CH-03",
    slug: "the-observers",
    chapter: "Chapter 03",
    title: "The Observers",
    summary:
      "Evidence of entities monitoring multiple realities: a listener beneath the seam, a tenant in the mirror, and a pattern that appears wherever the archive looks hardest.",
    body: [
      "If the unmapped structures are the Omniverse's furniture, the observers are its occupants — or its landlords. This chapter assembles the attentiveness reports from the seam (OEN-004), the mirrored returns from UNI-007 (OEN-008), and the survey-self descriptions from the Frontier approaches (OEN-002), and asks the question the case files keep circling: whether observation is a relationship the universe can have, or only one the archive can.",
      "The chapter closes on the sealed hypothesis (ZP-005, OEN-005): that the Unrecorded is generated by cataloguing. If the observers are real, the archive is the observed — and has been, by its own logs, since the first eleven-minute meeting.",
    ],
    evidence: ["OEN-004 attentiveness gradient", "OEN-008 mirrored logs", "ZP-005 sealed hypothesis"],
    linkedIds: ["ENT-005", "UNI-007", "LWD-004"],
    nextChapterId: "OM-CH-04",
    requiresDiscoveryId: "DSC-014",
  },
  {
    id: "OM-CH-04",
    slug: "the-origin-question",
    chapter: "Chapter 04",
    title: "The Origin Question",
    summary:
      "Conflicting theories about the beginning of existence: a primordial datum, a first reality, structures older than their skies, a recursion, a refusal — and one hypothesis still sealed.",
    body: [
      "Every origin hypothesis in the archive is filed in the Origin Realities registry (ORG-001…006), and they contradict each other in pairs. The chapter stages the disagreements as the evidence presents them: the datum that may be a place (ORG-001), the Engine that predates its builders' intentions (ORG-003), and the garden whose calendar predates its sky (ORG-004) — three exhibits that support three different beginnings and cannot all be filed under one.",
      "The chapter's finding is procedural: the agency's founding instruments assume an origin story the evidence no longer supports, and the assumption is load-bearing. Re-anchoring the datum (ZP-006) would settle the question by changing the subject. The Directorate has not scheduled the vote.",
    ],
    evidence: ["ORG-001…006 registry", "ZPE-003 pre-dated logs", "ZPE-011 deep garden calendar"],
    linkedIds: ["UNI-001", "UNI-010", "LWD-008"],
    nextChapterId: "OM-CH-05",
    requiresDiscoveryId: "DSC-012",
  },
  {
    id: "OM-CH-05",
    slug: "the-outer-void",
    chapter: "Chapter 05",
    title: "The Outer Void",
    summary:
      "The first confirmed evidence of something beyond the mapped Omniverse: a shadow the datum casts, an inventory of things the Void keeps, and a boundary that behaves like an audience.",
    body: [
      "The Outer Void is filed here not as a place but as a pressure: the shortfall in datum-based measurement (OVD-005), the structures that stop resolving at the frontier's edge (OVD-002), and the signals whose routing tables describe gateways no one has built (OVD-001).",
      "This chapter is gated differently from the others. Its exhibits require transit evidence (DSC-017, Null Gate) because the working group's position — recorded without enthusiasm — is that the Void should be approached through a door, not a telescope. What the Void keeps is listed in OVD-006. The list is longer than this paragraph.",
    ],
    evidence: ["OVD-005 datum's shadow", "OVD-006 void inventory", "OVD-004 modelling disagreement"],
    linkedIds: ["UNI-010", "OMV-004", "GTW-006"],
    nextChapterId: "OM-CH-06",
    requiresDiscoveryId: "DSC-017",
  },
  {
    id: "OM-CH-06",
    slug: "zero-point-return",
    chapter: "Chapter 06",
    title: "Zero Point",
    summary:
      "The connection, finally assembled: the Omniverse mystery and the Zero Point investigation are one file. The datum was never the edge of the map. It was the map's first entry — and something has been reading over the agency's shoulder since page one.",
    body: [
      "The investigation returns to its origin with better instruments and worse news. The eleven-minute decision (ZPE-012), the duplicate reception (ZP-002), the drift (ZP-001) and the unsent recommendation (ZP-006) assemble, in this chapter, into a single position: the Zero Point is the Omniverse's local customs post, and the agency has been stamping its own passports.",
      "The chapter ends without the revelation its predecessors promised by structure. The ultimate truth — the sealed hypothesis's full text, the Void's inventory, the Datum Keeper's intentions — remains classified, gated and, the working group notes, patient. The Omniverse does not conclude. It continues, off-archive, at a decreasing rate of drift.",
    ],
    evidence: ["ZPE-012 attributed minutes", "ZP-006 unsent recommendation", "OVD-006 void inventory"],
    linkedIds: ["UNI-010", "BLK-001", "BLK-002"],
    nextChapterId: null,
    requiresDiscoveryId: "DSC-013",
  },
];

export const OMNIVERSE_ROOT_ID = "OMN-000";
