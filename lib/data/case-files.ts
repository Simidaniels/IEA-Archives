import type { CaseFile } from "@/lib/types";

export const caseFiles: CaseFile[] = [
  {
    id: "CASE-OMEGA-001",
    slug: "omega-001-the-predecessor",
    caseId: "OMEGA-001",
    title: "The Predecessor",
    classification: "TOP SECRET",
    status: "INVESTIGATION ONGOING",
    locationId: "UNI-001",
    assignedPersonnel: ["PRS-001", "PRS-003", "PRS-006"],
    anomalyIds: ["ANO-006"],
    missionIds: ["MIS-005"],
    factionIds: ["FAC-005", "FAC-001"],
    summary:
      "A research team finds evidence that the I.E.A. may not be the first organization to explore the multiverse. An earlier agency appears to have disappeared without a trace.",
    body: [
      "The case opened when a survey archivist noticed that every pre-2847 document in the chronicles carries the same redaction - not a name, but a pattern of removal. The pattern matches no I.E.A. redaction standard. It was made by someone else.",
      "Cross-checking with the Outer Council register produced a contact date of 2478 with an agency using the I.E.A.'s own internal identifier. The Directorate's response has been to classify the discrepancy rather than resolve it. The assigned personnel have been asked to determine which organisation the register describes, and whether it stopped existing or merely stopped being visible.",
    ],
    evidence: [
      {
        id: "EV-001A",
        title: "Redacted chronicle set",
        summary:
          "All pre-2847 timeline entries share one redaction pattern, inconsistent with I.E.A. standards. The pattern is uniform across 369 years of records.",
        documentId: "ARC-002",
      },
      {
        id: "EV-001B",
        title: "Outer Council register extract",
        summary:
          "The Council lists a 2478 contact with an agency holding the I.E.A. identifier. The Council declines to provide the exchange's content.",
        requires: "DSC-001",
      },
      {
        id: "EV-001C",
        title: "Expedition 09 manifest fragment",
        summary:
          "A 2712 manifest recovered with a sequence number identical to a modern mission's internal number. The Directorate calls the match coincidental.",
        requires: "DSC-006",
      },
      {
        id: "EV-001D",
        title: "Monolith geometric constant",
        summary:
          "The ratio measured at the Monolith appears in gateways attributed to the Architects and in the 2241 predecessor gateway record.",
      },
      {
        id: "EV-001E",
        title: "Directorate archival note",
        summary:
          "A note in ARC-010's production file, not part of the issued summary, reads: 'line 07 is not ours to publish'. The note is unsigned.",
        requires: "DSC-010",
      },
    ],
    timeline: [
      { date: "2189", entry: "Earliest predecessor record filed; organisation redacted." },
      { date: "2478", entry: "Outer Council records contact with an agency using the I.E.A. identifier." },
      { date: "2712", entry: "Expedition 09 disappears; records become sparse." },
      { date: "2847", entry: "I.E.A. chartered. Inherited records classified." },
      { date: "2857", entry: "Case opened after the redaction pattern is noticed." },
    ],
    documentIds: ["ARC-002", "ARC-010"],
    resolution:
      "UNRESOLVED. The case requires evidence not currently available to recruits. Three readings remain open: Council error, identifier reuse, or institutional continuity.",
  },
  {
    id: "CASE-OMEGA-002",
    slug: "omega-002-the-long-silence",
    caseId: "OMEGA-002",
    title: "The Long Silence",
    classification: "CLASSIFIED",
    status: "ACTIVE / NO RECOVERY",
    locationId: "ANO-002",
    assignedPersonnel: ["PRS-002", "PRS-007"],
    anomalyIds: ["ANO-002"],
    missionIds: ["MIS-004", "MIS-002"],
    factionIds: [],
    summary:
      "An expedition enters the Glass Fault and does not return. Years later, its corrupted final packet begins repeating from a relay it never reached.",
    body: [
      "The original loss is documented in ARC-005. The case reopened when TRX-004's readable fragment repeated in 2856, emitted from a relay beyond the expedition's planned route. The repetitions are identical, which is not how corrupted packets behave.",
      "Commander Talv has requested recovery three times and been denied three times. Operative Corven, who has crossed the fault more often than anyone, has filed a sealed addendum that the Intelligence Director describes only as consistent.",
    ],
    evidence: [
      {
        id: "EV-002A",
        title: "Corrupted packet TRX-004",
        summary: "Approximately 12% readable. Contains a coordinate matching the Void Frontier.",
        documentId: "ARC-005",
      },
      {
        id: "EV-002B",
        title: "Repetition log 2856",
        summary: "Three identical emissions from a relay outside the expedition's route. The relay has no power source on record.",
        requires: "DSC-004",
      },
      {
        id: "EV-002C",
        title: "Paired-observer reconciliation",
        summary: "MIS-002 observers agree the fault edge is where the repetitions originate, and disagree about where that edge is.",
      },
      {
        id: "EV-002D",
        title: "Recovery denial, third",
        summary: "The denial cites a file Commander Talv is not cleared to read. The file identifier does not appear in the public registry.",
        requires: "DSC-007",
      },
    ],
    timeline: [
      { date: "2852", entry: "MIS-004 lost after 19 hours. One packet recovered." },
      { date: "2852", entry: "ARC-005 filed; recovery advised against." },
      { date: "2856", entry: "Packet fragment repeats from an unreached relay." },
      { date: "2857", entry: "Third recovery request denied. Case remains active." },
    ],
    documentIds: ["ARC-005", "TRX-004"],
    resolution:
      "UNRESOLVED. The repeating packet implies either an unlogged transmitter or a spatial property of the fault. No recovery mission has been authorised.",
  },
  {
    id: "CASE-OMEGA-003",
    slug: "omega-003-the-unregistered",
    caseId: "OMEGA-003",
    title: "The Unregistered",
    classification: "EYES ONLY",
    status: "INVESTIGATION ONGOING",
    locationId: "ANO-007",
    assignedPersonnel: ["PRS-003", "PRS-004"],
    anomalyIds: ["ANO-007"],
    missionIds: ["MIS-006"],
    factionIds: ["FAC-003"],
    summary:
      "Five sightings, no agreed appearance, one repeated pattern and a sealed hypothesis that the entity is a function of the archive itself.",
    body: [
      "The case exists because the sightings do not behave like a single object. Each instrument reports a different silhouette, yet the short burst recorded at each sighting is identical. That combination - disagreement in shape, agreement in pattern - is the case's entire foundation.",
      "The sealed hypothesis, filed by PRS-003, proposes that the Unregistered is generated by the archive's own record-keeping: a consequence of cataloguing rather than an inhabitant of the places catalogued. It has been kept sealed after the fifth sighting, at her request.",
    ],
    evidence: [
      {
        id: "EV-003A",
        title: "Sensor comparison, sighting 03",
        summary: "Optical, thermal and ranging records disagree on height, colour and limb count. Reproduced in ARC-009.",
        documentId: "ARC-009",
      },
      {
        id: "EV-003B",
        title: "Pattern correlation",
        summary: "Three independent recordings contain the same non-repeating pattern. No encoding has been attributed.",
        documentId: "TRX-008",
      },
      {
        id: "EV-003C",
        title: "Missing personnel ledger",
        summary: "Two crew are recorded as transferred rather than missing. Both transfer destinations are blank.",
        requires: "DSC-008",
      },
      {
        id: "EV-003D",
        title: "Sealed hypothesis cover sheet",
        summary: "The cover sheet is visible; the hypothesis is not. It reads: 'If the archive is the habitat, the entity is the occupant.'",
        requires: "DSC-009",
      },
    ],
    timeline: [
      { date: "2854", entry: "First extract filed in ARC-007." },
      { date: "2855", entry: "Second sighting in an unrelated region." },
      { date: "2856", entry: "Third and fourth sightings. ARC-009 filed." },
      { date: "2857", entry: "Fifth sighting at the Ilios Corridor." },
    ],
    documentIds: ["ARC-007", "ARC-009", "TRX-008"],
    resolution:
      "UNRESOLVED. Contact attempts are not authorised. The case may not be resolvable while the archive continues to record.",
  },
  {
    id: "CASE-OMEGA-004",
    slug: "omega-004-the-ninth-passenger",
    caseId: "OMEGA-004",
    title: "The Ninth Passenger",
    classification: "EYES ONLY",
    status: "INVESTIGATION ONGOING / SEALED",
    locationId: "UNI-006",
    assignedPersonnel: ["PRS-003", "PRS-007", "PRS-001"],
    anomalyIds: ["ANO-008"],
    missionIds: ["MIS-009"],
    factionIds: ["FAC-007"],
    summary:
      "Nine crew crossed into the Silent Reality. Eight returned. The outbound audio contains nine voices, and the archive's manifest changed before anyone noticed it should not have.",
    body: [
      "The case is a manifest dispute that became an ontological one. The Ninth Line departed with nine crew and returned with eight. The vessel's audio log contains nine voices on the outbound leg, including a ninth that answers direct questions. The surviving eight remember a colleague but disagree about the name.",
      "The archive did not merely omit the ninth crew member. Its pre-departure record was amended after the fact to match the arrival manifest, under a redaction rule that predates the mission by 369 years. The recovery mission MIS-009 found an independent medical scan that lists nine crew and redacts the ninth entry.",
      "The case is now the anchor of the Counting Error review. Its central question has shifted from who the ninth passenger was to whether the archive is capable of recording a person the threshold has decided not to return. The Quiet Office holds the file and has not scheduled a vote on the Locked Door's condition.",
    ],
    evidence: [
      {
        id: "EV-004A",
        title: "Outbound audio, nine voices",
        summary:
          "The ninth voice participates in conversation for the full outbound leg and is absent from the return. Its speech matches no crew member.",
        documentId: "TRX-004",
      },
      {
        id: "EV-004B",
        title: "Pre-departure medical scan",
        summary:
          "An independent scan at the Ilios Corridor lists nine crew. The ninth entry is redacted by a rule dated 2478.",
        requires: "DSC-006",
      },
      {
        id: "EV-004C",
        title: "Manifest reconciliation note",
        summary:
          "The archive's pre-departure record was amended after return. The amendment is logged, timestamped and unsigned.",
        documentId: "ARC-010",
      },
      {
        id: "EV-004D",
        title: "Probe condition, third return",
        summary:
          "A recovery probe returned with the Locked Door's condition embedded in metadata: the door opens when the agency decides what it is for.",
        requires: "DSC-009",
      },
    ],
    timeline: [
      { date: "2856", entry: "Ninth Line departs with nine crew through GTW-008." },
      { date: "2856", entry: "Vessel returns on schedule with eight crew and nine voices." },
      { date: "2856", entry: "Pre-departure manifest discovered to have been amended." },
      { date: "2856", entry: "BLK-003 sealed; GTW-008 embargoed." },
      { date: "2857", entry: "MIS-009 finds an independent nine-crew medical scan. Case remains open." },
    ],
    documentIds: ["ARC-010", "TRX-004", "BLK-003", "BLK-006"],
    resolution:
      "UNRESOLVED. Two readings remain: the ninth voice is a threshold artefact, or the archive removed a person. The Locked Door's condition may decide which.",
  },
  {
    id: "CASE-OMEGA-005",
    slug: "omega-005-the-second-hymn",
    caseId: "OMEGA-005",
    title: "The Second Hymn",
    classification: "TOP SECRET",
    status: "ACTIVE / MONITORED",
    locationId: "UNI-005",
    assignedPersonnel: ["PRS-007", "PRS-004"],
    anomalyIds: ["ANO-004", "ANO-005"],
    missionIds: ["MIS-004", "MIS-003"],
    factionIds: ["FAC-008", "FAC-005"],
    summary:
      "The Choir Hymn re-read differently, and the difference is not noise. A second hymn exists beneath the first, and the Splinter Choir claims it is the real archive.",
    body: [
      "The case began with a routine re-read of TRX-005. The Hymn's content had changed between readings without any change in the recording. The change was small: a sequence that had resolved as a single phrase now resolved as two overlapping phrases, one of which matched nothing in the translation matrix.",
      "The Threxian Weave confirmed a second harmonic layer beneath the first. The Splinter Choir then claimed the layer as its own, arguing that the main Choir's performance had corrupted the archive and that silence is the only faithful preservation. The main Null Choir has not responded to the claim.",
      "Broken Choir (EXP-003) was dispatched to find a physical source and found a relay broadcasting the team's own chatter back at them. The relay's log and the team's log disagree about the order of a decision by nine minutes. The case now asks whether the second hymn is a message, a memory, or a recording of the agency listening.",
    ],
    evidence: [
      {
        id: "EV-005A",
        title: "Re-read discrepancy",
        summary:
          "Three readings of TRX-005 disagree on phrase count. The recording's checksum is unchanged across all three.",
        documentId: "TRX-005",
      },
      {
        id: "EV-005B",
        title: "Threxian harmonic analysis",
        summary:
          "A second layer exists beneath the Hymn. The Weave declines to publish its full transcription.",
        requires: "DSC-005",
      },
      {
        id: "EV-005C",
        title: "Splinter Choir claim",
        summary:
          "A structurally Choir transmission asserts that the main Choir is dead and the Hollow Choir is its archive.",
        documentId: "BLK-005",
      },
      {
        id: "EV-005D",
        title: "Relay echo, Broken Choir",
        summary:
          "The relay returned the expedition's own mission chatter with a nine-minute delay and its own decision log.",
        documentId: "ARC-006",
      },
    ],
    timeline: [
      { date: "2853", entry: "First re-read discrepancy logged; Hymn alignment checked." },
      { date: "2856", entry: "Broken Choir locates a relay carrying the team's own chatter." },
      { date: "2856", entry: "Splinter Choir claim detected and translated under protest." },
      { date: "2857", entry: "Second harmonic layer confirmed; case remains active." },
    ],
    documentIds: ["TRX-005", "BLK-005", "ARC-006"],
    resolution:
      "UNRESOLVED. The second hymn is real. Whether it is message, memory or echo cannot be established while the Choir and its splinter disagree about what a record is.",
  },
  {
    id: "CASE-OMEGA-006",
    slug: "omega-006-the-last-ferry",
    caseId: "OMEGA-006",
    title: "The Last Ferry",
    classification: "RESTRICTED",
    status: "OPEN / SURVIVORS UNDER OBSERVATION",
    locationId: "UNI-008",
    assignedPersonnel: ["PRS-001", "PRS-006"],
    anomalyIds: ["ANO-008"],
    missionIds: [],
    factionIds: ["FAC-007"],
    summary:
      "A courier evacuated a failing station from the Furnace Reality. The captain remembers two runs. The station log records three, and the third brought back four people who do not exist on paper.",
    body: [
      "The evacuation of Furnace-Anchor was a straightforward rescue until the paperwork. Vanguard made two runs by its captain's account, carrying the station's crew out through a vent that opens on an unpredictable cycle. The station's log records three arrivals of the same vessel, nine minutes apart, each with the same captain and a slightly different passenger list.",
      "The third run evacuated four people absent from the station's crew manifest and from every archive record. They are alive, coherent and certain they have always been there. Both commanders pass polygraph. Neither will change their account. The vent recorded all three crossings identically.",
      "The four survivors are housed at Elysium Station under Quiet Office observation. The case is open because the archive can describe the discrepancy but cannot decide whether it is a rescue, a duplication, or a third category for which the agency has no form.",
    ],
    evidence: [
      {
        id: "EV-006A",
        title: "Station arrival log",
        summary:
          "Furnace-Anchor records three Vanguard arrivals, nine minutes apart, with three passenger lists.",
        documentId: "TRX-006",
      },
      {
        id: "EV-006B",
        title: "Captain's statement",
        summary:
          "Vanguard's captain remembers two runs and can account for every passenger on both. She does not recognise the four unlisted survivors.",
      },
      {
        id: "EV-006C",
        title: "Unlisted survivors, interviews",
        summary:
          "Four coherent adults with no archive entry, consistent memories of the station and no explanation for their absence from the manifest.",
        requires: "DSC-008",
      },
      {
        id: "EV-006D",
        title: "Vent transit telemetry",
        summary:
          "All three crossings carry identical signatures. The vent does not distinguish between the runs.",
        documentId: "GTW-010",
      },
    ],
    timeline: [
      { date: "2857", entry: "Furnace-Anchor loses power; Vanguard dispatched." },
      { date: "2857", entry: "Station log records three arrivals; captain reports two." },
      { date: "2857", entry: "Four unlisted survivors recovered and housed at Elysium." },
      { date: "2857", entry: "Vent sealed pending Counting Error review." },
    ],
    documentIds: ["TRX-006", "GTW-010"],
    resolution:
      "UNRESOLVED. The survivors are real by every test the agency can apply. Their absence from the record is equally real. Both cannot be true under the archive's current rules.",
  },
  {
    id: "CASE-OMEGA-007",
    slug: "omega-007-the-orpheus-record",
    caseId: "OMEGA-007",
    title: "The Orpheus Record",
    classification: "EYES ONLY",
    status: "SEALED / NO RECOVERY",
    locationId: "UNI-009",
    assignedPersonnel: ["PRS-002", "PRS-003"],
    anomalyIds: ["ANO-006"],
    missionIds: [],
    factionIds: ["FAC-007"],
    summary:
      "A six-person team entered an information-negative reality to grow a blank memory crystal. The crystal returned. It contains a record of events after the team stopped transmitting, written in the team lead's hand.",
    body: [
      "Project Orpheus was designed to produce a perfect blank: a Memory Crystal grown where information does not persist, so that it would inherit no structure and accept a record without noise. The theory was correct. The crystal returned intact. The team did not.",
      "The record inside the crystal includes the expedition's first four reports, a fifth report consisting of one sentence, and a sixth in the team lead's handwriting containing no words from any known language. It also includes events after the final transmission, described with the same precision as the earlier reports.",
      "The crystal is held under BLK-004. Two unauthorised reads have been logged, both from inside the archive. The access note reads: 'Do not read it aloud.' The case is sealed because the agency cannot determine whether the record is a survivor's account, an artefact of the medium, or a message from something that read the team.",
    ],
    evidence: [
      {
        id: "EV-007A",
        title: "Crystal growth record",
        summary:
          "The crystal was grown on the far side of GTW-011 and returned blank-seeded as designed. Residual structure is below the measurement floor.",
        documentId: "TECH-009",
      },
      {
        id: "EV-007B",
        title: "Fifth report",
        summary:
          "A single sentence in the team lead's hand: 'It is reading us back.'",
        requires: "DSC-009",
      },
      {
        id: "EV-007C",
        title: "Post-transmission narrative",
        summary:
          "The crystal records events after the team's final transmission, including the vessel's return. No team member is present in the account.",
        documentId: "BLK-004",
      },
      {
        id: "EV-007D",
        title: "Unauthorised read log",
        summary:
          "Two accesses logged from inside the Black Archive. The terminal used has no assigned operator.",
        requires: "DSC-007",
      },
    ],
    timeline: [
      { date: "2854", entry: "Orpheus team of six crosses GTW-011 with VSL-002 Prometheus." },
      { date: "2854", entry: "Vessel returns without the team; crystal recovered intact." },
      { date: "2854", entry: "Records degrade on return; crystal retains a complete narrative." },
      { date: "2856", entry: "BLK-004 sealed. No recovery authorised." },
    ],
    documentIds: ["TECH-009", "BLK-004", "ARC-008"],
    resolution:
      "SEALED. The record exists and cannot be verified from within the archive. The Directorate has declined to authorise a second crossing.",
  },
  {
    id: "CASE-OMEGA-008",
    slug: "omega-008-the-counting-error",
    caseId: "OMEGA-008",
    title: "The Counting Error",
    classification: "EYES ONLY",
    status: "ACTIVE / WORKING GROUP",
    locationId: "ANO-008",
    assignedPersonnel: ["PRS-001", "PRS-003", "PRS-007"],
    anomalyIds: ["ANO-008"],
    missionIds: ["MIS-009", "MIS-010"],
    factionIds: ["FAC-007"],
    summary:
      "Five sealed realities. Five discrepancies in the count of people. The working group's question is not what happened in each case but whether the archive has been measuring the wrong thing.",
    body: [
      "The case exists because no single incident did. Each sealed-reality discrepancy was investigated on its own terms and each investigation reached the same conclusion: the local facts are inconsistent. The Ninth Line lost a passenger the audio still records. Quiet Survey 12 gained an occupant the vessel does not carry. Furnace-Anchor logged a rescue nobody performed. Project Orpheus returned a record of a team that did not.",
      "A Quiet Office analyst compared the files and found the pattern. In every case, the number of people crossing differs from the number returning, and the archive's record disagrees with itself about which number is authoritative. The analyst proposed that the discrepancy is the anomaly and the reality is the correction.",
      "The working group has not adopted that reading, but it has adopted the analyst's recommendation: no further sealed-reality crossings until the pattern is understood. GTW-008 through GTW-011 remain sealed. The recommendation to re-anchor the personnel record is attached to this file and has not been sent to the Directorate.",
    ],
    evidence: [
      {
        id: "EV-008A",
        title: "Ninth Line manifest",
        summary:
          "Nine departed, eight returned, nine voices on the outbound audio. The archive amended its own pre-departure record.",
        documentId: "EXP-001",
      },
      {
        id: "EV-008B",
        title: "Quiet Survey 12 occupancy",
        summary:
          "Nineteen crew, nineteen chairs, twenty occupants. The twentieth chair has no reflected counterpart.",
        documentId: "EXP-004",
      },
      {
        id: "EV-008C",
        title: "Last Ferry runs",
        summary:
          "Two runs remembered, three logged, four unlisted survivors. All crossings carry identical telemetry.",
        documentId: "EXP-006",
      },
      {
        id: "EV-008D",
        title: "Orpheus team return",
        summary:
          "Six crossed. The vessel returned. The crystal returned. No team member did, yet the crystal records their return.",
        requires: "DSC-009",
      },
      {
        id: "EV-008E",
        title: "Missing line 07",
        summary:
          "A status summary with ten numbered lines and nine entries. The omission is not a redaction.",
        documentId: "ARC-010",
      },
    ],
    timeline: [
      { date: "2854", entry: "Orpheus team lost; crystal returns a contradictory record." },
      { date: "2856", entry: "Ninth Line returns with eight crew and nine voices." },
      { date: "2857", entry: "Quiet Survey 12 records twenty occupants for nineteen crew." },
      { date: "2857", entry: "Last Ferry log records three runs; captain remembers two." },
      { date: "2857", entry: "Comparative review identifies the pattern; ANO-008 filed." },
    ],
    documentIds: ["EXP-001", "EXP-004", "EXP-006", "ARC-010", "BLK-003"],
    resolution:
      "UNRESOLVED. The group's working hypothesis is that the count is the anomaly. If correct, every personnel record in the archive is a claim, not a fact.",
  },
];
