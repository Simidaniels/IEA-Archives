import type {
  ExpeditionLogEntry,
  ObservationRecord,
  PresenceChapter,
  SignalRecord,
  UnexplainedPhenomenon,
  UnknownCollective,
  UnknownObject,
  WayfarerArrival,
} from "@/lib/types";

/**
 * Independent Omniverse archive, part two: phenomena, objects, collectives,
 * observation records, Wayfarer expedition logs, signals, the PRESENCE
 * storyline and the arrival record. Every cross-reference resolves inside
 * the realm.
 */

export const unexplainedPhenomena: UnexplainedPhenomenon[] = [
  {
    id: "UPH-001",
    slug: "observation-duplication",
    name: "Observation Duplication",
    classification: "UNRESOLVED",
    category: "Observation duplication",
    symptoms: [
      "Survey frames containing viewpoints no instrument occupied.",
      "Records duplicated with small, courteous variations.",
      "The Pattern That Repeats (UEN-001) acquiring new hosts through documentation itself.",
    ],
    behaviour:
      "Observations duplicate their observers' positions and records, then diverge slowly. The duplication is never exact and never hostile; it is archival.",
    contradiction:
      "Duplicated records are each internally consistent and mutually exclusive — both cannot be the record, yet both pass every audit the expedition applies.",
    relatedIds: ["UEN-002", "UEN-001", "OBS-003"],
  },
  {
    id: "UPH-002",
    slug: "spatial-absence",
    name: "Spatial Absence",
    classification: "UNSTABLE",
    category: "Spatial absence",
    symptoms: [
      "Rooms, lakes and flights of stairs present to some senses and absent to instruments (ULC-003, UST-005).",
      "Objects locatable but not measurable (ULC-005).",
      "Deliveries arriving aboard ship without transit (UEN-003).",
    ],
    behaviour:
      "Space in the Inversion Fields is intermittently absent: present as experience, missing as measurement, and vice versa, on no schedule the expedition has been able to brief.",
    contradiction:
      "The same location files different observation records for different observers, each record complete and each observer sincere.",
    relatedIds: ["ULC-003", "ULC-005", "UST-005"],
  },
  {
    id: "UPH-003",
    slug: "identity-displacement",
    name: "Identity Displacement",
    classification: "UNCLASSIFIABLE",
    category: "Identity displacement",
    symptoms: [
      "Crew listed in the Census Wall (UST-003) before assignment, struck through in their own hand.",
      "Surveyor census page dated after departure, in landing-day ink (OBS-004 annex).",
      "Logbook handwriting acquiring the Pattern's rhythm (UEN-001).",
    ],
    behaviour:
      "Identities arrive early, leave late, or are filed by other hands. The expedition's personnel records are accurate in every particular except the particulars.",
    contradiction:
      "Two transferred crew are simultaneously listed aboard by the Wall and ashore by the ship; both records are audited, both are correct, and the crew in question report feeling both ways at once.",
    relatedIds: ["UST-003", "UEN-006", "OBS-004"],
  },
  {
    id: "UPH-004",
    slug: "non-linear-event-sequences",
    name: "Non-Linear Event Sequences",
    classification: "UNSTABLE",
    category: "Non-linear event sequence",
    symptoms: [
      "Events recurring in different orders for different observers (ULC-004).",
      "Photographs exposed before exposure (ULC-003).",
      "The crash recalled accurately before it happened (UEN-006).",
    ],
    behaviour:
      "Sequences hold locally and fail globally. Causality is courteous in the short term and unreliable in the long one, in proportions the expedition is still measuring.",
    contradiction:
      "The same four days are logged in four orders, all of them witnessed, none of them reconcilable into a single timeline the archivist will sign.",
    relatedIds: ["ULC-004", "UEN-006", "ULC-003"],
  },
  {
    id: "UPH-005",
    slug: "unprompted-environmental-change",
    name: "Unprompted Environmental Change",
    classification: "UNRESOLVED",
    category: "Environmental change",
    symptoms: [
      "The Unfinished Arch's shadow completing a span the arch leaves open (UST-002).",
      "Background order increasing between surveys (UEN-005).",
      "Harbour furniture in the Meridian Room (ULC-002) rearranged to surveyor height.",
    ],
    behaviour:
      "The environment edits itself between observations, generally toward tidiness. No agent is observed doing the editing; the editing is observed doing the agent's preferred layout.",
    contradiction:
      "Changes are unprompted, unwitnessed and beneficial — a combination the expedition's risk board has formally noted as more unsettling than damage.",
    relatedIds: ["UST-002", "UEN-005", "ULC-002"],
  },
  {
    id: "UPH-006",
    slug: "persistent-unknown-signals",
    name: "Persistent Unknown Signals",
    classification: "PARTIALLY UNDERSTOOD",
    category: "Persistent signal",
    symptoms: [
      "Nine-minute spaced exchanges with the Choir Beneath (UEN-004).",
      "Signals addressed to receivers that do not exist yet (SIG-002).",
      "A held note with no attack or decay (UST-001).",
    ],
    behaviour:
      "Signals persist across media and decades of subjective time, unchanging in content and unhurried in delivery. They are the most patient phenomena in the registry.",
    contradiction:
      "The signals are structured enough to answer and unstructured enough to refuse translation, in proportions that have not shifted in six cycles of effort.",
    relatedIds: ["SIG-001", "SIG-002", "UEN-004"],
  },
  {
    id: "UPH-007",
    slug: "reality-inconsistencies",
    name: "Reality Inconsistencies (Filed Contradictions)",
    classification: "UNCLASSIFIABLE",
    category: "Reality inconsistency",
    symptoms: [
      "Mutually exclusive complete records of the same event (ULC-006 town censuses).",
      "A name that is a place in one record and a person in the next (expedition filing note).",
      "Distances that agree in metres and disagree in metres.",
    ],
    behaviour:
      "Inconsistencies are not errors; they are the region's filing system. Each contradiction is stable, documented and resistant to every reconciliation the expedition has attempted, including the honest one of listing both.",
    contradiction:
      "This entry. Both of its halves are complete. The archivist's instruction stands: do not resolve.",
    relatedIds: ["ULC-006", "UPH-003", "UPH-004"],
  },
  {
    id: "UPH-008",
    slug: "the-unprompted-rest",
    name: "The Unprompted Rest",
    classification: "UNOBSERVED",
    category: "Observation event",
    symptoms: [
      "Instruments falling silent, in sequence, for exactly the duration of a held note.",
      "The expedition's own recorders pausing mid-entry, then resuming with the entry apparently complete.",
    ],
    behaviour:
      "At unpredictable intervals, observation stops — politely, completely, and in an order the engineers describe as 'the instruments taking turns'. It has never lasted longer than a held note. It has never been shorter.",
    contradiction:
      "The rest is not an absence of data. The data around it gains detail, as if the pause were spent on filing. The archivist logs the rest itself as an observation record.",
    relatedIds: ["UST-001", "OBS-008", "SIG-006"],
  },
];

export const unknownObjects: UnknownObject[] = [
  {
    id: "UOB-001",
    slug: "dimensionless-samples",
    name: "Dimensionless Samples",
    classification: "UNCLASSIFIABLE",
    proposedNatures: ["Natural formation", "Unidentified object", "Measurement courtesy declined"],
    description:
      "Small objects recovered from the Dimensionless Field (ULC-005): locatable, countable, warm, and without length, width or depth under any instrument the expedition operates. Removed from the field, they acquire dimensions — in unit systems the lab did not bring.",
    establishedFacts: [
      "Presence, position and temperature are measurable in the field.",
      "All dimensional measurement returns null in the field, consistently, across six instrument families.",
    ],
    unknowns: [
      "Whether the objects are physical, procedural, or merely well-attested.",
      "Why removed samples dimension themselves in foreign units.",
    ],
    relatedIds: ["ULC-005", "UPH-002"],
  },
  {
    id: "UOB-002",
    slug: "unsent-letters",
    name: "The Unsent Letters",
    classification: "UNRESOLVED",
    proposedNatures: ["Communication system", "Tool (epistolary)", "Natural formation of the region"],
    description:
      "Letters aboard the Wayfarer, correctly addressed to crew who have not yet been assigned berths, in handwriting the archivist has matched to crew members who deny the writing. Delivered by the routes described under UEN-003.",
    establishedFacts: [
      "Paper, ink and postage are consistent with expedition stores.",
      "Content is mundane: berth assignments, requests, thanks. The mundanity is the anomaly the archivist keeps underlining.",
    ],
    unknowns: [
      "Authorship, routing, and why the future is so well-mannered.",
    ],
    relatedIds: ["UEN-003", "ULC-006", "SIG-002"],
  },
  {
    id: "UOB-003",
    slug: "the-keystone-that-isnt",
    name: "The Keystone That Isn't",
    classification: "UNSTABLE",
    proposedNatures: ["Structural component (absent)", "Shadow object", "Filing convention"],
    description:
      "The keystone of the Unfinished Arch (UST-002), sought by every survey and found by none, whose shadow the arch nevertheless casts. Expeditions have catalogued its shadow, its absence and, once, its approximate whereabouts — from the wrong side of the arch.",
    establishedFacts: [
      "The arch is load-complete without it.",
      "Its shadow is measurable, regular and complete.",
    ],
    unknowns: ["Where it is kept, and by what the arch is finished."],
    relatedIds: ["UST-002", "UPH-005"],
  },
  {
    id: "UOB-004",
    slug: "filtered-water-deliveries",
    name: "Filtered Water Deliveries",
    classification: "OBSERVED",
    proposedNatures: ["Communication (service)", "Tool use by a resident", "Natural formation behaviour"],
    description:
      "Regular deliveries of filtered water at the expedition camp intake, attributed to the Stillwater tenant (UEN-008). Quantity, schedule and filtration quality are consistent; the delivery mechanism is unobserved and the quartermaster has classified the matter as 'local procurement' with the commander's countersignature.",
    establishedFacts: [
      "Deliveries occur on schedule regardless of camp consumption.",
      "Water is filtered to a standard exceeding expedition equipment.",
    ],
    unknowns: ["Mechanism, motive, and whether the ledger entry is understood by its author."],
    relatedIds: ["UEN-008", "ULC-007"],
  },
  {
    id: "UOB-005",
    slug: "the-eleventh-chair",
    name: "The Eleventh Chair",
    classification: "UNRESOLVED",
    proposedNatures: ["Unidentified object", "Tool (mnemonic)", "Furniture of the region"],
    description:
      "An eleventh chair at the expedition mess table, present in photographs, absent from the ship's inventory, occupied — by the crew's unanimous, unembarrassed account — on every evening meal since Cycle 03. The twelfth setting is laid nightly by habit. Nothing has ever sat in it that the crew will describe, and nothing has ever not.",
    establishedFacts: [
      "Photographs show the chair; inventories do not.",
      "Crew accounts of its occupancy agree in detail and differ in occupant.",
    ],
    unknowns: [
      "What the chair is for, and whether the twelfth setting is.",
    ],
    relatedIds: ["UST-003", "UPH-003"],
  },
  {
    id: "UOB-006",
    slug: "second-horizon-fragment",
    name: "Second Horizon Fragment",
    classification: "FORBIDDEN",
    proposedNatures: ["Structural fragment (attributed)", "Unidentified object"],
    description:
      "A single fragment recovered at the survey limit toward the Second Horizon Ring (UST-008): a curved segment of unknown material, colder than its surroundings by a consistent margin, humming at the Held Note Monument's frequency two octaves down. Recovery suspended the same cycle; the fragment is stored unexamined beyond inventory photographs.",
    establishedFacts: [
      "Material matches no catalogued sample, including the Monument's.",
      "Temperature offset is constant and unaffected by storage conditions.",
    ],
    unknowns: ["Everything else, including whether 'fragment' is the right noun."],
    relatedIds: ["UST-008", "UST-001", "REG-06"],
  },
];

export const unknownCollectives: UnknownCollective[] = [
  {
    id: "UCI-001",
    slug: "chorus-that-answers",
    name: "The Chorus That Answers",
    classification: "PARTIALLY UNDERSTOOD",
    organisationEvidence:
      "The Choir Beneath (UEN-004) responds in structured exchanges with memory across sessions — the expedition's strongest evidence for an organised, non-verbal intelligence distributed through the crust, rather than a resonance effect.",
    communication:
      "Harmonic exchange through the substrate. Semantic content unresolved; turn-taking and motif-recall are established.",
    description:
      "Filed as a collective because its responses behave like a society's: consistent voice, remembered grievances (an early survey's engine noise, answered for three cycles), and protocol (it waits to be addressed first, every time, without exception recorded).",
    uncertainties: [
      "Whether the Chorus is a civilisation, a choir, or a very patient recording.",
      "What it remembers the expedition for.",
    ],
    relatedIds: ["UEN-004", "SIG-001"],
  },
  {
    id: "UCI-002",
    slug: "slow-accountants",
    name: "The Slow Accountants",
    classification: "UNRESOLVED",
    organisationEvidence:
      "The Census Wall's (UST-003) entries continue, reconcile and correct themselves on a schedule no expedition member maintains. The wall's arithmetic is flawless and its bookkeeping opinionated: disputed entries are struck through, in the handwriting of the person disputed.",
    communication:
      "Written, posthumous to the entries themselves; the only addressed correspondence is the struck-through names, which the wall appears to consider replies.",
    description:
      "Filed as a collective because the ledger behaves like one: departments (the wall's sectors), standards (its striking-through style), and a memory longer than the expedition's. Whether accountants are a species here or a structure with habits is the open question the archivist has stopped asking at meals.",
    uncertainties: [
      "Authorship of the entries and the strike-throughs.",
      "What the wall is counting toward.",
    ],
    relatedIds: ["UST-003", "UPH-003", "UEN-008"],
  },
  {
    id: "UCI-003",
    slug: "committee-of-one",
    name: "The Committee of One",
    classification: "NON-LOCAL",
    organisationEvidence:
      "Instruments, structures and phenomena across REG-03 coordinate their timing without a coordinator anyone can locate (UEN-007). The committee is filed as a collective of one member, whose membership roster is the coordination itself.",
    communication:
      "None addressed to the expedition. Coordination is observed, never received.",
    description:
      "The registry's driest joke, kept because the alternative — several unrelated coincidences in perfect timing — was judged ruder. The Committee of One may be the region's way of holding a meeting; the expedition attends by being observed.",
    uncertainties: ["Membership, agenda, and whether the expedition has been minuted."],
    relatedIds: ["UEN-007", "UST-006"],
  },
  {
    id: "UCI-004",
    slug: "gardeners-of-the-unseen",
    name: "The Gardeners of the Unseen",
    classification: "UNOBSERVED",
    organisationEvidence:
      "The Library of Unopened Gardens (UST-007) is maintained: shelving order improves between surveys, pollen appears in sealed housings, and unsurveyed sectors gain structure faster than surveyed ones. Somebody — or something — gardens the frequencies.",
    communication:
      "None detected. The tending is the communication the archivist can defend.",
    description:
      "Filed as a collective purely on the tidiness: one gardener could do it, and the data prefers several, on grounds the archivist describes as 'workload'. The classification UNOBSERVED is literal: they have never been detected, only their gardening.",
    uncertainties: ["Whether they exist, garden, or are the region's way of describing itself."],
    relatedIds: ["UST-007", "UEN-005"],
  },
];

export const observationRecords: ObservationRecord[] = [
  {
    id: "OBS-001",
    title: "First survey of the Known Boundary",
    classification: "OBSERVED",
    reliability: "VERIFIED",
    date: "Cycle 01",
    source: "Wayfarer landing survey",
    regionId: "REG-01",
    summary:
      "Landing field established. Held Note Monument photographed complete; Stillwater lake located; first filtered-water delivery logged at camp intake.",
    detail:
      "The expedition's first full survey day. Instruments mutually consistent for the first and, the archivist notes, only extended period. The Stillwater tenant's first delivery arrived the same evening, unrequested, correctly addressed to the camp quartermaster by name.",
    relatedIds: ["UST-001", "ULC-007", "UEN-008"],
  },
  {
    id: "OBS-002",
    title: "Acoustic shadow survey",
    classification: "PARTIALLY UNDERSTOOD",
    reliability: "CORROBORATED",
    date: "Cycle 02",
    source: "Wayfarer acoustic array",
    regionId: "REG-03",
    summary:
      "Sound arrives early toward a focal absence (the Listening Tower, UST-004). The Pattern That Repeats is first identified in the survey's own photographs.",
    detail:
      "Triangulation from nine positions converges on an empty point with the confidence of a mass and the mass of nothing. The chevron pattern appears in three frames taken before the pattern was catalogued.",
    relatedIds: ["UST-004", "UEN-001"],
  },
  {
    id: "OBS-003",
    title: "Approach surveys that disagree",
    classification: "UNRESOLVED",
    reliability: "DISPUTED",
    date: "Cycle 03",
    source: "Expedition survey teams A and B",
    regionId: "REG-02",
    summary:
      "Two teams survey the same approach to the Unfinished Arch and return distances differing by 11%, with identical terrain notes and complete confidence on both sides.",
    detail:
      "Neither team made an error any instrument can identify. The archived resolution is to file both distances, which the archivist describes as 'the region's preferred tense'.",
    relatedIds: ["UST-002", "ULC-002"],
  },
  {
    id: "OBS-004",
    title: "Census Wall close survey",
    classification: "UNRESOLVED",
    reliability: "DISPUTED",
    date: "Cycle 05",
    source: "Wayfarer close-survey party",
    regionId: "REG-02",
    summary:
      "The Census Wall's register includes the expedition's crew by name and berth, future movements included. Two transferred crew are struck through in a surveyor's own hand; the surveyor was standing beside the wall when her handwriting was recorded there.",
    detail:
      "Photographs and the wall agree. The ship's roster and the wall disagree by exactly the transferred complement. The surveyor's statement is filed in full and ends: 'I did not write it. I recognise the handwriting. Both of those are entries.'",
    relatedIds: ["UST-003", "UPH-003"],
  },
  {
    id: "OBS-005",
    title: "Stair descents and basin photography",
    classification: "UNSTABLE",
    reliability: "CORROBORATED",
    date: "Cycle 04–05",
    source: "Expedition survey teams",
    regionId: "REG-04",
    summary:
      "Sevenfold Stair descended three times with three different conclusions. Lightfall Basin photographs develop before exposure; the developed plates show the surveyors mid-task, before the task.",
    detail:
      "All three expeditions completed the seventh flight. Two report dry boots; one reports the lake present and the descent incomplete. The plates are evidence-grade by every test the expedition applies, which is the problem the record exists to state.",
    relatedIds: ["UST-005", "ULC-003"],
  },
  {
    id: "OBS-006",
    title: "Ring approach and field crossings",
    classification: "UNRESOLVED",
    reliability: "CORROBORATED",
    date: "Cycle 06",
    source: "Wayfarer close approach",
    regionId: "REG-03",
    summary:
      "Close approach to the Hollow Meridian confirms gravitational inertia and optical transparency. Crossings of the Dimensionless Field return samples that acquire foreign units on removal.",
    detail:
      "The ring's timing correlation with unrelated phenomena (UEN-007) is first quantified in this survey's annex, which is why the approach was not repeated.",
    relatedIds: ["UST-006", "ULC-005"],
  },
  {
    id: "OBS-007",
    title: "Background anisotropy survey",
    classification: "UNOBSERVED",
    reliability: "UNVERIFIED",
    date: "Cycle 07",
    source: "Wayfarer deep-field instruments",
    regionId: "REG-05",
    summary:
      "Background radiation shows shelving-shaped order (UST-007). Pollen analogue recovered from sealed housings the following cycle; viable under no tested atmosphere.",
    detail:
      "Two instruments, one conclusion, zero structures. The survey is filed as the expedition's most honest null result: everything it measured was the shadow of an organisation.",
    relatedIds: ["UST-007", "UEN-005"],
  },
  {
    id: "OBS-008",
    title: "Long-baseline parallax toward the Second Horizon",
    classification: "FORBIDDEN",
    reliability: "UNVERIFIED",
    date: "Cycle 09",
    source: "Wayfarer long-baseline array",
    regionId: "REG-06",
    summary:
      "Parallax suggests a second ring approaching at a matching rate. Observation suspended by expedition order after the instruments began returning the expedition's own approach vector, from the other side.",
    detail:
      "The survey ends with the array facing itself. The archivist's closing note is one line: 'We have been observed returning the compliment.' Approach to REG-06 is forbidden by standing order.",
    relatedIds: ["UST-008", "ULC-008"],
  },
];

export const expeditionLogs: ExpeditionLogEntry[] = [
  {
    id: "WFL-01",
    title: "Landing field established",
    cycle: "Cycle 01",
    classification: "OBSERVED",
    summary:
      "The Wayfarer sets down in the Known Boundary with hull damage assessed as serious but contained. Navigation cannot identify the surrounding environment. First filtered water arrives at camp that evening.",
    detail:
      "The log opens with the arrival telemetry the crew will argue about for six cycles: every instrument agrees the vessel is somewhere, and no instrument can say where in any frame the expedition brought with it. The landing field is chosen because the instruments agree on it, which the commander notes is the best definition of ground available.",
    relatedIds: ["REG-01", "ULC-007"],
  },
  {
    id: "WFL-02",
    title: "First survey: the monument hums",
    cycle: "Cycle 01–02",
    classification: "PARTIALLY UNDERSTOOD",
    summary:
      "The Held Note Monument is photographed, approached and listened to. Its tone matches no ship system. The surveyor's sketch shows the top segment the instruments cannot find.",
    detail:
      "Filed as the expedition's first lesson: sketches are records too, and the region keeps both kinds. The monument's frequency changes between survey days in a pattern the acoustics team has stopped trying to predict and started trying to harmonise with.",
    relatedIds: ["UST-001", "OBS-001"],
  },
  {
    id: "WFL-03",
    title: "The margins",
    cycle: "Cycle 04",
    classification: "UNRESOLVED",
    summary:
      "The expedition logbook's margins acquire the Pattern That Repeats. Entries end with its rhythm. The archivist logs the colonisation of the record by the record — and then, in the next entry, logs that the previous sentence was also colonised.",
    detail:
      "The log is quarantined as a source and retained as a specimen. All subsequent entries are dictated to a second, clean logbook, whose margins are inspected at every watch change. The clean logbook is clean as of this writing. This sentence is being dictated.",
    relatedIds: ["UEN-001", "UPH-001"],
  },
  {
    id: "WFL-04",
    title: "The wall knows the roster",
    cycle: "Cycle 05",
    classification: "UNRESOLVED",
    summary:
      "Close survey of the Census Wall confirms crew entries, future movements and two strike-throughs in the surveyor's own hand. The expedition's response is procedural: the roster is re-issued, the wall is re-read, and both documents are filed as correct.",
    detail:
      "The commander signs the re-issued roster in the mess, under the eleventh chair. The wall, surveyed that evening, shows the signature already present, drying. The expedition's standing order after Cycle 05 is to treat predictions as weather: noted, planned around, never debated.",
    relatedIds: ["UST-003", "UOB-005"],
  },
  {
    id: "WFL-05",
    title: "We have been here",
    cycle: "Cycle 05–06",
    classification: "UNSTABLE",
    summary:
      "Three crew independently recall the crash sequence in matching detail before the survey season in which it is filed. The medical officer's one-line summary is entered into the log verbatim.",
    detail:
      "'The crew is not precognitive. The crew is archived.' The log records the line, the silence after it, and the decision — minuted by the commander, witnessed by all — to continue the survey anyway, with the recollections treated as records of a place that remembers forward.",
    relatedIds: ["UEN-006", "UPH-004"],
  },
  {
    id: "WFL-06",
    title: "Standing order: do not knock twice",
    cycle: "Cycle 07–09",
    classification: "FORBIDDEN",
    summary:
      "Final filed log section. Approach to the Outer Unknown is forbidden by standing order; the Second Horizon survey is suspended; the expedition continues mapping the Known Boundary and lists its unknowns in the order it meets them.",
    detail:
      "The log closes with the expedition's working rules: log the second observer; answer the mail; leave offerings at the still lake; never complete another cartographer's song (adopted from guild law, source unattributed); and if the instruments fall silent in sequence, file the rest and make tea. The tea rule is the only one nobody has questioned.",
    relatedIds: ["REG-06", "UST-008", "UPH-008"],
  },
];

export const signalRecords: SignalRecord[] = [
  {
    id: "SIG-001",
    title: "Nine-minute exchanges with the Choir Beneath",
    classification: "PARTIALLY UNDERSTOOD",
    reliability: "CORROBORATED",
    date: "Cycle 01–06",
    summary:
      "Harmonic exchanges with the crustal Choir (UEN-004): four exchanges, each answered after a nine-minute interval, motifs remembered across sessions.",
    detail:
      "The interval is constant, the content cumulative. The translation board's position is that the expedition is being taught a language at the speed of politeness; the geologists' position is that it is being answered by a recording. Both positions are filed. The Choir, addressed on the subject, responded with the motif the expedition uses for 'again'.",
    relatedIds: ["UEN-004", "UCI-001"],
  },
  {
    id: "SIG-002",
    title: "Pre-dated reply",
    classification: "UNRESOLVED",
    reliability: "CORROBORATED",
    date: "Cycle 05",
    summary:
      "A signal reply received nine minutes before its transmission, on a frequency the ship had not yet operated, acknowledging content the transmission had not yet sent.",
    detail:
      "Clock verification is total: three independent timepieces, the ship's chronometer, and the crust's own resonance (OBS-002's shadow measurements) all place receipt first. The reply's text is filed under seal at the archivist's request; its existence is not sealed, which the archivist describes as the point.",
    relatedIds: ["UEN-003", "UOB-002"],
  },
  {
    id: "SIG-003",
    title: "Held note transmissions",
    classification: "UNRESOLVED",
    reliability: "VERIFIED",
    date: "Cycle 02–09",
    summary:
      "A sustained tone matching the Held Note Monument's frequency, received on decommissioned bands, structured in phrases with no attack or decay — the monument, broadcasting, or being broadcast through.",
    detail:
      "Phrases arrive when the Monument is surveyed and stop when it is not. The acoustics team has stopped calling this correlation remarkable and started calling it scheduling.",
    relatedIds: ["UST-001", "UPH-006"],
  },
  {
    id: "SIG-004",
    title: "Addressed to receivers that do not exist yet",
    classification: "UNCLASSIFIABLE",
    reliability: "UNVERIFIED",
    date: "Cycle 03–09",
    summary:
      "Routing-table transmissions on retired bands, addressed to receivers the expedition has not built, in protocols it has not published, for gateways it has not catalogued.",
    detail:
      "Decoded content is complete and functional: the tables work. The expedition has chosen, by minuted vote, not to build the receivers. The signals continue, the vote is re-taken quarterly, and the margin narrows.",
    relatedIds: ["UEN-003", "REG-06"],
  },
  {
    id: "SIG-005",
    title: "The pattern in the static",
    classification: "UNRESOLVED",
    reliability: "DISPUTED",
    date: "Cycle 04–09",
    summary:
      "Chevron-pattern modulation found in ship static, matching the Pattern That Repeats (UEN-001) in spectrogram form. Disputed as instrumentation artefact; the dispute is filed with the spectrograms.",
    detail:
      "Three mitigation attempts (shielding, filtering, power isolation) each relocated the pattern to a different band. The engineers' consensus, minuted without enthusiasm: the pattern is not in the static, the static is in the pattern.",
    relatedIds: ["UEN-001", "UPH-001"],
  },
  {
    id: "SIG-006",
    title: "The rest, recorded",
    classification: "UNOBSERVED",
    reliability: "UNVERIFIED",
    date: "Cycle 02–09",
    summary:
      "The expedition's recorders pause in sequence during UPH-008 rests and resume with entries apparently completed. The pauses themselves are the signal record; the completed entries are filed as evidence the pause was spent, not lost.",
    detail:
      "Cross-referenced with the ship's tea rule (WFL-06), which the crew adopted after the third rest and have never rescinded. The archivist notes that the rests' total duration now exceeds the expedition's longest survey, which is also noted, and filed, and not elaborated upon.",
    relatedIds: ["UPH-008", "UST-001"],
  },
];

export const presenceChapters: PresenceChapter[] = [
  {
    id: "PRES-01",
    slug: "the-arrival",
    chapter: "Chapter 01",
    title: "THE ARRIVAL",
    summary:
      "The Wayfarer survives its crossing: damaged, unlocated, and carrying a message it cannot source. The expedition begins again with six instruments, one monument, and a lake that keeps waters for them.",
    body: [
      "The Wayfarer's crossing is filed in the arrival record: hyperdrive achieved and lost, a wormhole entered, instability fought, a crash that the crew survived and the ship mostly did not. What the instruments agreed on afterward was almost nothing — except that the environment around the landing field was consistent enough to be believed, and that something had addressed the crew by name in a voice with no source.",
      "IT KNOWS YOU ARE HERE. The crew's first debate — signal, warning, or greeting — is preserved in the earliest signal records because the archive never resolved it. The second debate, whether the message was sent at all, is the one the rest of this storyline is about.",
    ],
    evidence: ["Wayfarer arrival record", "SIG-003 held note transmissions", "WFL-01 landing field established"],
    linkedIds: ["ULC-007", "UST-001"],
    nextChapterId: "PRES-02",
  },
  {
    id: "PRES-02",
    slug: "something-moved",
    chapter: "Chapter 02",
    title: "SOMETHING MOVED",
    summary:
      "A structure observed from one position is no longer there from the next. There is no evidence that it moved. The expedition begins filing positions the way it files weather: dated, witnessed, and expected to change its mind.",
    body: [
      "The second chapter is an inventory of discrepancies that refused to stay small: approach distances that differ by eleven percent with identical terrain, a monument complete in photographs and absent in instruments, a coast that files a different length for every surveyor. None of it is damage. All of it is motion without a mover anyone can subpoena.",
      "The expedition's response is the archive's founding Omniverse method: record everything twice, believe both records, and let the contradictions accumulate into a shape. The shape, by Cycle 05, has a name the crew uses only ironically. The archivist has stopped using it ironically.",
    ],
    evidence: ["OBS-003 approach surveys", "UST-002 unfinished arch", "ULC-004 disagreeing coast"],
    linkedIds: ["UST-002", "ULC-004"],
    nextChapterId: "PRES-03",
    requiresDiscoveryId: "DSC-019",
  },
  {
    id: "PRES-03",
    slug: "the-second-observer",
    chapter: "Chapter 03",
    title: "THE SECOND OBSERVER",
    summary:
      "Observation systems record a second observer where no physical entity is detected. The expedition continues its surveys in the knowledge — filed, minuted, and never resolved — that it is also being surveyed.",
    body: [
      "The frames from unoccupied positions (OBS-003 annex) are the chapter's exhibits: photographs composed from viewpoints the expedition never took, exposures made during a blackout, corrections applied in hands the crew recognises. The Second Observer (UEN-002) never intervenes. It collaborates, which the survey teams find worse.",
      "By this chapter the expedition has stopped asking whether it is alone and started asking who is keeping the combined archive. The question is filed verbatim, unanswered, in three separate logbooks — one of which is the Pattern's.",
    ],
    evidence: ["UEN-002 second observer", "OBS-003 survey frames review", "WFL-03 the margins"],
    linkedIds: ["UEN-002", "UST-004"],
    nextChapterId: "PRES-04",
    requiresDiscoveryId: "DSC-020",
  },
  {
    id: "PRES-04",
    slug: "the-place-that-remembers",
    chapter: "Chapter 04",
    title: "THE PLACE THAT REMEMBERS",
    summary:
      "A location contains evidence of events the expedition has not yet experienced. The origin of the evidence is unknown. The crew's recollections begin arriving before the events they recall.",
    body: [
      "The Census Wall's future entries, the crash recalled before it was survived, the surveyor's strike-through in her own hand: the chapter assembles the memory phenomena (UEN-006, UPH-004) under one heading the medical officer chose and the archivist ratified — places here remember forward, and the expedition is filed inside their recollections whether it cooperates or not.",
      "The chapter's finding is procedural and bleak: the expedition cannot distinguish, from inside, between foreknowledge and record-keeping. It can only choose which tense to file in. It files in the past tense now, and the wall accepts the courtesy.",
    ],
    evidence: ["UST-003 census wall", "UEN-006 memory that arrives early", "WFL-05 we have been here"],
    linkedIds: ["UST-003", "UEN-006"],
    nextChapterId: "PRES-05",
    requiresDiscoveryId: "DSC-021",
  },
  {
    id: "PRES-05",
    slug: "the-unwritten",
    chapter: "Chapter 05",
    title: "THE UNWRITTEN",
    summary:
      "Structures with no beginning, creator or identifiable purpose. The expedition stops asking who built them and starts asking what 'built' could mean here.",
    body: [
      "The Unwritten Expanse's structures (UST-002, UST-007) and the collectives inferred behind them (UCI-004) share a property the registry finally names plainly: they have no origin story, and the region declines to supply one. Every probe returns conditions, never histories.",
      "The chapter is the investigation's methodological crisis in miniature: an archive built to catalog origins, confronting exhibits that refuse the category. The archivist's solution — file the refusal as the record — is adopted as Omniverse policy from this chapter forward, and the reader is asked to notice that the policy is also a surrender.",
    ],
    evidence: ["UST-007 library of unopened gardens", "UCI-004 gardeners of the unseen", "REG-02 unwritten expanse"],
    linkedIds: ["UST-007", "UCI-004", "REG-02"],
    nextChapterId: "PRES-06",
    requiresDiscoveryId: "DSC-022",
  },
  {
    id: "PRES-06",
    slug: "the-presence",
    chapter: "Chapter 06",
    title: "THE PRESENCE",
    summary:
      "Multiple investigations converge on one suggestion: the Omniverse may be responding to observation. The agency cannot establish whether the response is intentional.",
    body: [
      "The Presence is this storyline's name for its central pressure: the coordination across instruments (UEN-007), the cataloguing effects (UPH-008), the deliveries and pre-dated replies (UEN-003), and a message that may have been the environment recognising an arrival it was expecting. Each exhibit is documented. Together they describe something that behaves, at every scale the expedition can measure, like attention.",
      "The chapter refuses its own conclusion on purpose. Intentional or not, the Presence is the best-fitting account of the evidence and the archivist's filing of it — under a symbol, not a name — is the investigation's most honest sentence. What the expedition does next is Chapter 07's problem, which is evidence that it has happened before.",
    ],
    evidence: ["UEN-007 unnamed coordination", "UPH-008 unprompted rest", "SIG-006 the rest, recorded"],
    linkedIds: ["UEN-007", "UPH-008"],
    nextChapterId: "PRES-07",
    requiresDiscoveryId: "DSC-023",
  },
  {
    id: "PRES-07",
    slug: "the-other-arrival",
    chapter: "Chapter 07",
    title: "THE OTHER ARRIVAL",
    summary:
      "Evidence accumulates that the Wayfarer may not have been the first vessel to cross into this environment. No previous expedition is recorded anywhere. The evidence does not say who arrived before it. It says the environment was ready.",
    body: [
      "The exhibits are small and cumulative: a harbour prepared before the need, letters addressed before the berths, a census listing crew before transfer, a second horizon approaching at a matching rate. Individually, each is the region's established weirdness. Together, they describe a place that has received a vessel before — and kept the arrangements.",
      "Chapter 07 is gated by the Null Signature discovery (DSC-017) for the same reason the expedition gated its own approach: some conclusions should require a transit, not a reading. What the chapter finds on the other side of that gate is not an answer. It is a second set of preparations, older than the first, and a standing order the crew wrote without remembering the precedent: do not knock twice.",
    ],
    evidence: ["UOB-002 unsent letters", "UST-008 second horizon ring", "SIG-004 addressed to future receivers"],
    linkedIds: ["UST-008", "UOB-002", "SIG-004"],
    nextChapterId: "PRES-08",
    requiresDiscoveryId: "DSC-018",
  },
  {
    id: "PRES-08",
    slug: "the-unresolved",
    chapter: "Chapter 08",
    title: "THE UNRESOLVED",
    summary:
      "The investigation reaches the point where its own evidence contradicts itself in complete sentences. The story remains open — deliberately, and the archivist insists, correctly.",
    body: [
      "The final chapter inventories the contradictions the expedition has learned to file rather than fight: a present that remembers forward, records that arrive before their events, a coordination with one member, a garden tended by nobody detectable, and a message whose sender cannot be established by any instrument aboard. Each is documented. None is resolved. The chapter's finding is that resolution, here, would be a filing error.",
      "The Presence storyline ends the way the crossing began — with the vessel still damaged, the instruments still disagreeing politely, and the environment still in possession of the last word. The archive's final entry in this file is the standing order the crew adopted in Cycle 07 and have not rescinded: log the second observer, answer the mail, leave offerings at the still lake, and if everything goes quiet at once, make tea and wait for the note to resolve on its own terms.",
    ],
    evidence: ["UPH-007 filed contradictions", "WFL-06 standing order", "OVD-006 void inventory (sealed)"],
    linkedIds: ["UPH-007", "WFL-06"],
    nextChapterId: null,
    requiresDiscoveryId: "DSC-017",
  },
];

export const wayfarerArrival: WayfarerArrival = {
  designation: "IEA-EXPLORER-01",
  name: "THE WAYFARER",
  crossingHistory: [
    "Departed the known Multiverse from the homepage threshold after dimensional stabilisation checks.",
    "Activated hyperdrive; stellar trails confirmed departure from normal travel geometry.",
    "Crossed the Multiverse boundary — known existence filed as left behind.",
    "Entered a massive wormhole structure and traversed its interior under tracking instruments.",
  ],
  wormholeTraversal:
    "The vessel traversed the wormhole's rotating ring structure for eleven minutes by ship clocks (duration disputed by shore clocks, which were not present). Entry, traversal and exit rings are logged in the expedition's first signal records; the wormhole's far side does not correspond to any catalogued destination.",
  dimensionalInstability:
    "During traversal the ship reported declining dimensional stability, loss of navigation reference, an unknown gravitational force, and rising thrust demand — in that order, twice. The stabilisation lattice cycled to emergency allocation and held, barely.",
  crashReport:
    "A major dimensional disturbance threw the vessel off its plotted exit vector. The Wayfarer tumbled, lost thrust, and made a controlled emergency landing in the Known Boundary. The wormhole collapsed behind it. No crew were lost; the ship's condition is filed below and has not been upgraded since.",
  damageAssessment: [
    "Hull: lattice ring scored, two stabiliser fins cracked (load-rated, monitored).",
    "Propulsion: hyperdrive coil failed safe; sublight drive at reduced output, flickering under load.",
    "Navigation: primary reference lost; stellar fixes unreliable in REG-02 and beyond.",
    "Shields: bubble generator cycling at partial capacity; full bubble frangible.",
    "Comms: transmitter operational; receivers exhibit pre-dated replies (SIG-002).",
    "Crew: all recovered; medical annex notes pre-recalled events (UEN-006) under observation.",
  ],
  navigationFailure:
    "The Wayfarer's navigation system cannot identify the surrounding environment in any frame it carried across the boundary. Coordinates return the datum-null result: the vessel knows where it landed only by the expedition's own surveys (REG-01 charts, provisional and dated).",
  recoveryStatus:
    "DAMAGED / OPERATIONAL AT REDUCED CAPACITY — repairs proceeding with local resources and the Stillwater tenant's unrequested assistance (filtered water, salvaged sealant). The vessel is not flight-ready for return transit; no attempt is currently planned. See WFL-06 standing orders.",
  firstObservations: [
    "The Held Note Monument hums in a frequency matching no ship system (UST-001).",
    "The lake at Stillwater is tenanted and courteous (ULC-007, UEN-008).",
    "Filtered water arrives at camp intake before camp is established (UOB-004).",
    "The Census Wall undertakes to know the crew by name (UST-003).",
  ],
  message: "IT KNOWS YOU ARE HERE.",
};
