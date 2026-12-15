import type {
  RealmRegion,
  UnidentifiedEntity,
  UnknownLocation,
  UnknownStructure,
} from "@/lib/types";

/**
 * The independent Omniverse realm: original cosmology and records that
 * reference only each other. Nothing here links to the Multiverse archive;
 * the sole connection back is EXIT OMNIVERSE.
 */

export const realmRegions: RealmRegion[] = [
  {
    id: "REG-01",
    name: "The Known Boundary",
    classification: "PARTIALLY UNDERSTOOD",
    description:
      "The first region where the Wayfarer's instruments behave consistently enough to be believed. It is not the beginning of the Omniverse — it is simply where observation becomes possible. Charts here are provisional and dated.",
    status: "Observed / charting provisional",
  },
  {
    id: "REG-02",
    name: "The Unwritten Expanse",
    classification: "UNRESOLVED",
    description:
      "A region containing structures that appear to exist without conventional physical foundations. Boundaries cannot be reliably mapped; two surveys of the same approach return different distances, both internally consistent.",
    status: "Observation inconsistent",
  },
  {
    id: "REG-03",
    name: "The Silent Structures",
    classification: "UNCLASSIFIABLE",
    description:
      "Massive formations that appear to exist independently of observable space. They are not located so much as presupposed: instruments agree on their effects and disagree on their positions. Their purpose is unknown.",
    status: "Effects observed / positions unresolved",
  },
  {
    id: "REG-04",
    name: "The Inversion Fields",
    classification: "UNSTABLE",
    description:
      "Regions where familiar properties of existence appear reversed or inconsistent: distance varies with observation, events precede causes, objects persist only while unobserved, and the same location files different records for different observers.",
    status: "Observation changes the region",
  },
  {
    id: "REG-05",
    name: "The Unobserved",
    classification: "UNOBSERVED",
    description:
      "An unexplored classification for phenomena that cannot be detected through conventional observation. Its contents are inferred from conservation failures — structures present in records, absent in instruments.",
    status: "Inferred only",
  },
  {
    id: "REG-06",
    name: "The Outer Unknown",
    classification: "FORBIDDEN",
    description:
      "An extremely restricted region beyond the expedition's current ability to observe. Even its existence remains unverified. Instruments pointed at it return their own noise, politely amplified.",
    status: "Unverified / do not approach",
  },
];

export const unknownStructures: UnknownStructure[] = [
  {
    id: "UST-001",
    slug: "held-note-monument",
    name: "The Held Note Monument",
    designation: "Structure / REG-01",
    classification: "PARTIALLY UNDERSTOOD",
    regionId: "REG-01",
    appearance:
      "A freestanding arch of dark mineral glass, seamless, humming at a single frequency that matches no instrument aboard the Wayfarer. Survey portraits show it complete; the monument's own base shows it unfinished.",
    observationHistory: [
      "Cycle 01 — first photographed at 4 km; arch complete.",
      "Cycle 01 +2h — re-photographed at 400 m; top segment absent from all instruments, present in crew sketch.",
      "Cycle 02 — acoustic survey: the hum resolves into a held note with no attack or decay.",
    ],
    knownProperties: [
      "Emits a single sustained tone (frequency varies by measurement day).",
      "Monolith-grade dimensional stability: unaffected by Inversion-adjacent weather effects in REG-01.",
      "No tool marks, seams or fasteners detected at any resolution.",
    ],
    unknownProperties: [
      "Whether the missing segment is absent, elsewhere, or scheduled.",
      "Whether the tone is signal, symptom or coincidence of geometry.",
    ],
    evidence: ["OBS-001 first survey", "WFL-02 expedition log: first survey"],
    relatedIds: ["ULC-001", "UPH-001"],
  },
  {
    id: "UST-002",
    slug: "unfinished-arch",
    name: "The Unfinished Arch",
    designation: "Structure / REG-02",
    classification: "UNRESOLVED",
    regionId: "REG-02",
    appearance:
      "A load-perfect arch whose keystone slot is empty and whose shadow nonetheless closes the span. Crews report walking under it twice per crossing without turning around.",
    observationHistory: [
      "Cycle 03 — two independent approaches return distances differing by 11% with identical terrain notes.",
      "Cycle 04 — the arch's shadow is surveyed at local noon and again at an instrument-verified midnight.",
    ],
    knownProperties: [
      "Supports its own span with the keystone demonstrably absent.",
      "Shadow behaviour is consistent and repeatable; the arch's is not.",
    ],
    unknownProperties: [
      "Whether the missing keystone exists in a neighbouring description of the same place.",
      "Who or what the arch is for.",
    ],
    evidence: ["OBS-003 approach surveys"],
    relatedIds: ["ULC-008", "UPH-005"],
  },
  {
    id: "UST-003",
    slug: "census-wall",
    name: "The Census Wall",
    designation: "Structure / REG-02",
    classification: "UNCLASSIFIABLE",
    regionId: "REG-02",
    appearance:
      "A wall the length of a valley, covered in population registers in no known script. Entries continue to accumulate. The wall's census currently lists the Wayfarer's crew — by name, rank and berth — including two crew who transferred off the expedition before departure.",
    observationHistory: [
      "Cycle 03 — wall photographed; register unreadable at range.",
      "Cycle 05 — close survey: entries include future-dated crew movements.",
      "Cycle 06 — the two transferred crew are struck through, in a hand the surveyor identifies as her own.",
    ],
    knownProperties: [
      "Entries are added between observations without any witness or vehicle present.",
      "Script matches no catalogued language; numerals match expedition mathematics exactly.",
    ],
    unknownProperties: [
      "Authorship, purpose, and whether the struck-through names remain people.",
      "Whether the wall predicts or merely records with unusual confidence.",
    ],
    evidence: ["OBS-004 census survey", "WFL-04 log: the wall knows the roster"],
    relatedIds: ["UEN-008", "UPH-003"],
  },
  {
    id: "UST-004",
    slug: "listening-tower",
    name: "The Listening Tower That Is Not There",
    designation: "Structure / REG-03",
    classification: "NON-LOCAL",
    regionId: "REG-03",
    appearance:
      "No structure is observed. What is observed is its effect: a perfect acoustic shadow in which all sound arrives three seconds early, and a listening-shaped absence that every instrument agrees is exerting directionality.",
    observationHistory: [
      "Cycle 02 — acoustic anomaly first logged near the Silent Structures approach.",
      "Cycle 05 — directionality triangulated to a point with no mass, light or occlusion signature.",
    ],
    knownProperties: [
      "Sound propagates toward the point faster than local physics permits, from every direction tested.",
      "The point's inferred position is stable across observers and seasons.",
    ],
    unknownProperties: [
      "Whether anything is there, was there, or is listening from elsewhere.",
      "Why the effect has a focal point but no object.",
    ],
    evidence: ["OBS-002 acoustic shadow survey"],
    relatedIds: ["UEN-002", "REG-03"],
  },
  {
    id: "UST-005",
    slug: "sevenfold-stair",
    name: "The Sevenfold Stair",
    designation: "Structure / REG-04",
    classification: "UNSTABLE",
    regionId: "REG-04",
    appearance:
      "Seven flights of perfect stairs descending into a plain lake. The seventh flight is completed identically on every approach; the lake it enters is dry in photographs, wet to the touch, and seven steps deep by every sounding that returns.",
    observationHistory: [
      "Cycle 04 — full descent completed by two surveyors; both report dry boots.",
      "Cycle 05 — third descent: lake present on instruments, absent to the eye.",
    ],
    knownProperties: [
      "Geometry is exact, repeatable and load-bearing in all tests.",
      "The lake/absence alternates by observer, not by time.",
    ],
    unknownProperties: [
      "What the stair descends into, and for whom the seventh flight is kept.",
    ],
    evidence: ["OBS-005 stair descents"],
    relatedIds: ["ULC-004", "UPH-002"],
  },
  {
    id: "UST-006",
    slug: "hollow-meridian",
    name: "The Hollow Meridian",
    designation: "Structure / REG-03",
    classification: "UNRESOLVED",
    regionId: "REG-03",
    appearance:
      "A planet-scale ring standing on nothing, inside which the sky continues uninterrupted. Instruments pass through its plane without registering a boundary; navigation treats it as a landmark in every chart the expedition has drawn.",
    observationHistory: [
      "Cycle 02 — ring resolved at extreme range.",
      "Cycle 06 — close approach: interior/exterior distinction refuses measurement.",
    ],
    knownProperties: [
      "Gravitationally inert at all tested ranges.",
      "Optically transparent in a way that preserves starlight exactly.",
    ],
    unknownProperties: [
      "Whether it is a structure, a boundary, or a habit of observation.",
      "Why every chart's meridian converges on it.",
    ],
    evidence: ["OBS-006 ring approach"],
    relatedIds: ["UST-001", "UEN-001"],
  },
  {
    id: "UST-007",
    slug: "library-of-unopened-gardens",
    name: "The Library of Unopened Gardens",
    designation: "Structure / REG-05",
    classification: "UNOBSERVED",
    regionId: "REG-05",
    appearance:
      "No building is observed. What is observed is shelving-shaped order in the region's background radiation — ranked, indexed, and dusted with pollen that no local organism produces.",
    observationHistory: [
      "Cycle 07 — background-radiation anisotropy catalogued by two instruments.",
      "Cycle 08 — pollen analogue recovered; viable under no tested atmosphere.",
    ],
    knownProperties: [
      "The anisotropy is structured like a catalogue: ordered, redundant, and complete to a boundary.",
      "Pollen grains carry genetic material matching nothing in the expedition's samples — including, the lab notes, the expedition.",
    ],
    unknownProperties: [
      "Whether anything is shelved, gardened, or merely described that way by pattern-hungry instruments.",
    ],
    evidence: ["OBS-007 anisotropy survey"],
    relatedIds: ["ULC-007", "UCI-004"],
  },
  {
    id: "UST-008",
    slug: "second-horizon-ring",
    name: "The Second Horizon Ring",
    designation: "Structure / REG-06",
    classification: "FORBIDDEN",
    regionId: "REG-06",
    appearance:
      "At the limit of telescope range, a ring identical in every measurable respect to the Hollow Meridian (UST-006) — except that approaching instruments report it approaching back, at a matching rate, from the far side of the Outer Unknown.",
    observationHistory: [
      "Cycle 09 — long-baseline parallax suggests mutual approach; approach vector unresolved.",
      "Cycle 09 +1d — observation suspended by expedition order.",
    ],
    knownProperties: [
      "Parallax is consistent with a second ring at extreme range.",
      "Nothing else is established. That is the finding.",
    ],
    unknownProperties: [
      "Everything else, including whether it is a ring.",
    ],
    evidence: ["OBS-008 long-baseline parallax (suspended)"],
    relatedIds: ["UST-006", "REG-06"],
  },
];

export const unidentifiedEntities: UnidentifiedEntity[] = [
  {
    id: "UEN-001",
    slug: "the-pattern-that-repeats",
    name: "The Pattern That Repeats",
    designation: "Entity / REG-02",
    classification: "UNRESOLVED",
    form: "Self-replicating pattern with no stable physical carrier",
    characteristics:
      "A sequence of light, sound and structural arrangements that copies itself into whatever medium observes it: survey photographs contain it, transcripts acquire it, and one expedition logbook now ends every entry with its rhythm.",
    appearances: [
      "First identified in Cycle 02 survey photography (a repeating chevron formation in three unrelated frames).",
      "Detected in the expedition's own logbook margins, Cycle 04.",
    ],
    behaviour:
      "It propagates through records. Each new medium that hosts it gains the pattern and loses nothing else — which is precisely what makes containment a filing problem rather than an engineering one.",
    observedEffects: [
      "Pattern present in photographs taken before the pattern was first identified.",
      "Logbook entries acquire the rhythm without the author noticing.",
    ],
    unknowns: [
      "Whether the pattern is the entity, its message, or its excrement.",
      "Whether deleting records deletes it, or merely files it under absence.",
    ],
    threatAssessment: "UNKNOWN",
    locations: "REG-02 primarily; detected in expedition records ship-wide",
    incidents: ["Cycle 02 first detection", "Cycle 04 logbook colonisation"],
    evidence: ["OBS-002 acoustic shadow survey (pattern-adjacent)", "WFL-03 log: the margins"],
    observationNotes:
      "Do not transcribe the pattern into new media for study. The expedition's archivist has filed the pattern's description in three places and noticed the fourth appearing by itself.",
    relatedIds: ["UST-004", "UPH-001"],
  },
  {
    id: "UEN-002",
    slug: "the-second-observer",
    name: "The Second Observer",
    designation: "Entity / REG-03",
    classification: "UNCLASSIFIABLE",
    form: "Unknown observer; no physical entity detected",
    characteristics:
      "Observation systems repeatedly record a second observer: viewpoints with no instrument behind them, sight-lines filled by nobody, and survey frames composed as if seen from a position the expedition never occupied.",
    appearances: [
      "Cycle 03 survey frames include a viewpoint 12 m left of the camera position.",
      "Cycle 05 — the second viewpoint is occupied during a blackout; the frame is exposed anyway.",
    ],
    behaviour:
      "It observes the observers, from positions its hosts never take. It has never intervened, materialised, or been recorded from outside its own frames.",
    observedEffects: [
      "Frames captured from unoccupied positions.",
      "Survey logs corrected for parallax the surveyor did not make.",
    ],
    unknowns: [
      "Whether it is an entity, a second expedition, or the region's way of being seen.",
      "Why it never appears in its own frames.",
    ],
    threatAssessment: "UNKNOWN",
    locations: "REG-03 survey theatres; inferred presence ship-wide",
    incidents: ["Cycle 03 first off-position frame", "Cycle 05 blackout exposure"],
    evidence: ["OBS-003 survey frames review", "PRES-03 chapter evidence"],
    observationNotes:
      "The expedition's standing order is to log the second viewpoint when it occurs and continue the survey. The order was written by the surveyor. The surveyor's log shows the order written twice, in two hands.",
    relatedIds: ["UST-004", "UPH-004"],
  },
  {
    id: "UEN-003",
    slug: "the-unaddressed",
    name: "The Unaddressed",
    designation: "Entity / REG-04",
    classification: "NON-LOCAL",
    form: "Non-local intelligence (inferred); no stable location",
    characteristics:
      "An intelligence inferred from mail that arrives: messages, objects and one crew member's personal effects delivered aboard the Wayfarer by routes that bypass every hatch, addressed correctly to people who had not yet been assigned quarters.",
    appearances: [
      "Cycle 04 — sealed parcels aboard, addressed to future berth assignments.",
      "Cycle 05 — a signal received on a frequency the ship has not previously operated.",
    ],
    behaviour:
      "It corresponds. Always correctly, always early, and never through a channel the expedition can identify as open at the time of receipt.",
    observedEffects: [
      "Deliveries precede their own addressing.",
      "Signal replies predate transmissions by minutes that vary but never resolve to zero.",
    ],
    unknowns: [
      "Whether it is one correspondent or a postal property of the region.",
      "What it is corresponding about, beyond punctuality.",
    ],
    threatAssessment: "UNKNOWN",
    locations: "No stable location; effects ship-wide and at expedition camps",
    incidents: ["Cycle 04 first parcel", "Cycle 05 pre-dated reply"],
    evidence: ["SIG-002 pre-dated reply", "OBS-005 stair descents (deliveries adjacent)"],
    observationNotes:
      "The expedition answers its mail. The alternative — silence — was tested once, in Cycle 04, and the parcels continued, which the archivist files under matters the report declines to summarise further.",
    relatedIds: ["SIG-002", "ULC-006"],
  },
  {
    id: "UEN-004",
    slug: "the-choir-beneath",
    name: "The Choir Beneath",
    designation: "Entity / REG-01",
    classification: "PARTIALLY UNDERSTOOD",
    form: "Distributed consciousness in a geological substrate",
    characteristics:
      "A resonant system distributed through the Known Boundary's mineral crust that responds to the Wayfarer's engines, hull harmonics and crew voices with structured delays. It is the only putative entity in this registry that answers when addressed in its own medium.",
    appearances: [
      "Cycle 01 — engine-note response from the crust below the landing field.",
      "Cycle 06 — harmonic conversation: four exchanges, nine-minute spacing (see UPH-006).",
    ],
    behaviour:
      "It converses in resonance and remembers conversations. Its replies are musically coherent and semantically unresolved; the translation board and the geologists are both, for once, in agreement that more exchanges will help and also that they might not.",
    observedEffects: [
      "Crustal resonance answering hull harmonics within minutes.",
      "Repeated motifs across separate contact sessions.",
    ],
    unknowns: [
      "Whether the Choir is one mind, many, or a recording infrastructure.",
      "What it is saying, if the motifs are language.",
    ],
    threatAssessment: "LOW",
    locations: "REG-01 crustal substrate, landing-field region",
    incidents: ["Cycle 01 first response", "Cycle 06 harmonic exchange"],
    evidence: ["SIG-001 nine-minute exchanges", "OBS-001 first survey"],
    observationNotes:
      "The friendliest entry in this registry and therefore the most carefully watched. The expedition's geologist has requested, and been refused, a transfer to the Choir's fan club.",
    relatedIds: ["SIG-001", "ULC-007"],
  },
  {
    id: "UEN-005",
    slug: "the-gardener-of-static",
    name: "The Gardener of Static",
    designation: "Entity / REG-05",
    classification: "UNOBSERVED",
    form: "Structure behaving as though alive (inferred)",
    characteristics:
      "Inferred from the Library of Unopened Gardens (UST-007): shelving-shaped order in background radiation, tended — by pollen drifts that reorganise after every survey — as if maintained by something that gardens frequencies.",
    appearances: [
      "Never observed directly; inferred from anisotropy maintenance (Cycle 07–08).",
    ],
    behaviour:
      "It tends. Unsurveyed sectors gain order between visits; surveyed sectors, the archivist notes, gain it more slowly, as if aware of being watched and too polite to make a scene.",
    observedEffects: [
      "Background anisotropy reorganises toward greater order between surveys.",
      "Pollen analogue appears in sealed instrument housings.",
    ],
    unknowns: [
      "Everything except the tending.",
      "Whether 'gardener' is a metaphor the data keeps suggesting or a job description.",
    ],
    threatAssessment: "UNKNOWN",
    locations: "REG-05 (The Unobserved), inferred throughout",
    incidents: ["Cycle 07 anisotropy catalogued", "Cycle 08 pollen in sealed housings"],
    evidence: ["UST-007 library surveys", "OBS-007 anisotropy survey"],
    observationNotes:
      "Filed UNOBSERVED because every detection is an inference from tidiness. The expedition's archivist has stopped using the word 'ghost' and started using the word 'staff'.",
    relatedIds: ["UST-007", "ULC-007"],
  },
  {
    id: "UEN-006",
    slug: "the-memory-that-arrives-early",
    name: "The Memory That Arrives Early",
    designation: "Entity / REG-04",
    classification: "UNSTABLE",
    form: "Reality-responsive formation; entity status disputed",
    characteristics:
      "A repeatable experience aboard survey teams: crew recall events hours before they occur, in accurate detail, and file the recollections as memories. The expedition's medical officer has stopped calling it déjà vu in reports, on grounds that the reports themselves are among the evidence.",
    appearances: [
      "Cycle 03 — surveyor recalls the Census Wall by name before departure.",
      "Cycle 05 — three crew independently recall the crash sequence (which had not yet occurred) in matching sequence.",
    ],
    behaviour:
      "It arrives early, to everyone at once, and leaves the recollections behind as genuine memories. No crew member has experienced it as a warning; all have experienced it as familiarity retroactively installed.",
    observedEffects: [
      "Pre-experienced events recalled with sensory detail.",
      "Recollections agree across independent crew.",
    ],
    unknowns: [
      "Whether it is an entity, a regional property of the Inversion Fields, or a feature of memory under survey conditions.",
      "Why the crash was remembered accurately and nothing else has been.",
    ],
    threatAssessment: "UNKNOWN",
    locations: "REG-04 primarily; recalled aboard ship-wide",
    incidents: ["Cycle 03 wall pre-recall", "Cycle 05 crash pre-recall"],
    evidence: ["OBS-004 census survey (pre-recalled)", "WFL-05 log: we have been here"],
    observationNotes:
      "The medical officer's summary is one line: 'The crew is not precognitive. The crew is archived.' Filed verbatim at her request.",
    relatedIds: ["UST-003", "UPH-002"],
  },
  {
    id: "UEN-007",
    slug: "the-unnamed-coordination",
    name: "The Unnamed Coordination",
    designation: "Entity / REG-03",
    classification: "UNCLASSIFIABLE",
    form: "Multi-form coordinated presence (inferred)",
    characteristics:
      "When the expedition's instruments are cross-correlated, a coordination appears: structures, signals and phenomena that share timing, orientation and — the analysts insist on the word — manners. No single form presents itself; the coordination presents everywhere at once.",
    appearances: [
      "Inferred from cross-correlation reviews (Cycle 06).",
      "Name withheld by the expedition's own archivists, who file it under a symbol instead.",
    ],
    behaviour:
      "It coordinates the region the way a conductor coordinates an orchestra that is also the concert hall. Whether it conducts or merely is the occasion for music is the registry's open question.",
    observedEffects: [
      "Independent phenomena sharing timing signatures.",
      "Survey corrections arriving from instruments that were off.",
    ],
    unknowns: [
      "Whether 'it' is grammatical here at all.",
      "Whether the coordination includes the expedition's own instruments — the review board's working assumption is yes.",
    ],
    threatAssessment: "UNKNOWN",
    locations: "REG-03 throughout; inferred presence in all regions",
    incidents: ["Cycle 06 correlation review"],
    evidence: ["OBS-006 ring approach (timing correlation)", "PRES-06 chapter evidence"],
    observationNotes:
      "The registry's most honest entry: a coordination observed once, named never (the archivists use a symbol), and filed UNCLASSIFIABLE because every available classification assumes a bounded thing.",
    relatedIds: ["UST-006", "UPH-006"],
  },
  {
    id: "UEN-008",
    slug: "the-stillwater-tenant",
    name: "The Stillwater Tenant",
    designation: "Entity / REG-01",
    classification: "OBSERVED",
    form: "Resident intelligence in a still lake (inferred)",
    characteristics:
      "The Known Boundary's still lake (ULC-007) is occupied. Water samples, acoustic returns and one unaccompanied dive bell agree: something lives in the lake, keeps it still, and has rendered services to the expedition — filtered water, in quantities, on a schedule the quartermaster describes as 'found'.",
    appearances: [
      "Cycle 02 — lake water found filtered at the expedition camp intake.",
      "Cycle 04 — dive bell logs a resident presence, unhurried and curious.",
    ],
    behaviour:
      "It tenants. It maintains the lake's stillness, filters expedition water as a courtesy, and withdraws when approached directly. The expedition's standing order is to leave offerings of survey data at the shore, which it accepts by consuming the paper.",
    observedEffects: [
      "Lake remains perfectly still under all weather.",
      "Filtered water appears at camp intake on a regular schedule.",
    ],
    unknowns: [
      "What it is, beyond a tenant with excellent lake management.",
      "Whether the paper-eating is communication, diet, or filing.",
    ],
    threatAssessment: "LOW",
    locations: "ULC-007 Stillwater lake, REG-01",
    incidents: ["Cycle 02 first filtered delivery", "Cycle 04 dive bell encounter"],
    evidence: ["OBS-001 first survey", "WFL-01 log: landing field"],
    observationNotes:
      "The only entity in this registry with a service record. The quartermaster's inventory lists its deliveries under 'local procurement' and the expedition's commander has let the entry stand, twice.",
    relatedIds: ["ULC-007", "UST-001"],
  },
];

export const unknownLocations: UnknownLocation[] = [
  {
    id: "ULC-001",
    slug: "plain-of-no-horizon",
    name: "The Plain of No Horizon",
    designation: "Location / REG-01",
    classification: "PARTIALLY UNDERSTOOD",
    regionId: "REG-01",
    appearance:
      "A mineral plain that continues past every measurable horizon. Survey parties walk for days over level ground; the sky dims and brightens without a visible sun path, and the Held Note Monument (UST-001) is visible from everywhere on it, at the same size.",
    properties: [
      "No horizon detectable by any instrument or sight-line.",
      "The Monument subtends a constant angle from all surveyed points.",
    ],
    unknownProperties: [
      "Whether the plain is finite with the horizon merely shy, or the wrong shape entirely.",
    ],
    observationRecords: ["OBS-001 first survey"],
    relatedIds: ["UST-001", "REG-01"],
  },
  {
    id: "ULC-002",
    slug: "meridian-room",
    name: "The Meridian Room",
    designation: "Location / REG-02",
    classification: "UNRESOLVED",
    regionId: "REG-02",
    appearance:
      "An interior measured from outside at 40 metres square and from inside at considerably more. Corridors extend the room; doors open on the same room at different depths. The expedition's tape measures return politely inconsistent figures and have been retired from meridian duty.",
    properties: [
      "Interior volume exceeds exterior measurement by a factor that varies by surveyor.",
      "Rooms repeat with variation, like verses.",
    ],
    unknownProperties: [
      "Whether the excess is space, sequence, or courtesy.",
      "How many verses there are.",
    ],
    observationRecords: ["OBS-003 approach surveys"],
    relatedIds: ["UST-002", "UPH-005"],
  },
  {
    id: "ULC-003",
    slug: "lightfall-basin",
    name: "Lightfall Basin",
    designation: "Location / REG-04",
    classification: "UNSTABLE",
    regionId: "REG-04",
    appearance:
      "A basin where light travels toward its source. Lamps illuminate the hand that holds them only on the return leg; shadows precede their objects; the expedition's survey lights arrive at their targets before being switched on, as recorded by the targets' own photography.",
    properties: [
      "Illumination is retrocausal within the basin at consistent offsets.",
      "Photographs exposed in the basin develop before exposure.",
    ],
    unknownProperties: [
      "Whether the basin is a place where light behaves differently, or where time does and light is merely blamed.",
    ],
    observationRecords: ["OBS-005 stair descents (basin-adjacent)"],
    relatedIds: ["UST-005", "UPH-002"],
  },
  {
    id: "ULC-004",
    slug: "disagreeing-coast",
    name: "The Disagreeing Coast",
    designation: "Location / REG-04",
    classification: "UNRESOLVED",
    regionId: "REG-04",
    appearance:
      "A coastline filed differently by every observer: length, harbours and even the direction of the sea vary by surveyor, while each surveyor's record is internally flawless and each claims the others' records are also flawless — just about somewhere else.",
    properties: [
      "Coastline measurements are observer-consistent and mutually exclusive.",
      "All parties agree the disagreements are real and polite.",
    ],
    unknownProperties: [
      "Whether the coast has one true form deferred, or none pending consensus.",
    ],
    observationRecords: ["OBS-004 census survey (coast legs)"],
    relatedIds: ["UPH-004", "ULC-006"],
  },
  {
    id: "ULC-005",
    slug: "dimensionless-field",
    name: "The Dimensionless Field",
    designation: "Location / REG-02",
    classification: "UNCLASSIFIABLE",
    regionId: "REG-02",
    appearance:
      "A field of objects with no measurable dimensions: instruments record their presence, their positions and their temperatures, and return null for length, width and depth in every combination of units the expedition carries.",
    properties: [
      "Objects are locatable, countable and photographable; they are not measurable.",
      "Samples removed from the field acquire dimensions — inconsistently, and in unit systems the lab did not supply.",
    ],
    unknownProperties: [
      "Whether the objects have dimensions elsewhere, or whether measurement is a local courtesy the field declines.",
    ],
    observationRecords: ["OBS-006 ring approach (field crossings)"],
    relatedIds: ["UOB-001", "UPH-003"],
  },
  {
    id: "ULC-006",
    slug: "town-of-two-records",
    name: "The Town of Two Records",
    designation: "Location / REG-04",
    classification: "UNSTABLE",
    regionId: "REG-04",
    appearance:
      "A town of some hundreds of buildings maintained to archival standard, containing no inhabitants in any record the expedition can subpoena. Its two censuses — both current, both audited — disagree on population by exactly the expedition's complement, in both directions, at once.",
    properties: [
      "Buildings are maintained, heated and inventoried; occupancy is unrecorded in both censuses.",
      "Mail addressed to the town arrives aboard the Wayfarer (see UEN-003).",
    ],
    unknownProperties: [
      "Whether the town is populated by its records, its buildings, or its correspondents.",
    ],
    observationRecords: ["OBS-004 census survey"],
    relatedIds: ["UST-003", "UEN-003"],
  },
  {
    id: "ULC-007",
    slug: "stillwater",
    name: "Stillwater",
    designation: "Location / REG-01",
    classification: "OBSERVED",
    regionId: "REG-01",
    appearance:
      "A perfectly still lake in the Known Boundary, mirror-flat under all weather, tenanted (UEN-008). Its surface reflects the sky as it was, by the dive bell's log, slightly before the sky changed.",
    properties: [
      "Surface remains motionless in all conditions; ripples decay instantly.",
      "Reflections lag sky changes by a consistent small offset.",
    ],
    unknownProperties: [
      "The tenant's nature and the lag's cause.",
      "Whether the lake is a location or a resident with a body of water.",
    ],
    observationRecords: ["OBS-001 first survey", "WFL-01 log: landing field"],
    relatedIds: ["UEN-008", "UST-001"],
  },
  {
    id: "ULC-008",
    slug: "the-edge-that-recedes",
    name: "The Edge That Recedes",
    designation: "Location / REG-06",
    classification: "FORBIDDEN",
    regionId: "REG-06",
    appearance:
      "Whatever lies at the far survey limit of the Outer Unknown: approached by every instrument, arrived at by none. Optical returns suggest a shoreline; ranging suggests the shoreline stepping back at matching speed; the expedition's charts contain a blank margin shaped exactly like the approach.",
    properties: ["Approach velocity matches recession velocity at all tested ranges."],
    unknownProperties: ["Everything past the margin, including whether 'past' applies."],
    observationRecords: ["OBS-008 long-baseline parallax (suspended)"],
    relatedIds: ["UST-008", "REG-06"],
  },
];
