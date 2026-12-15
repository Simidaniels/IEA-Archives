import type { Discovery } from "@/lib/types";

export const discoveries: Discovery[] = [
  {
    id: "DSC-001",
    name: "The Missing Line",
    clue: "A status summary with ten numbered lines and nine entries.",
    condition: { type: "visit", target: "/archives/cycle-09-status" },
    reward: "Unlocks case OMEGA-001 evidence EV-001B (Outer Council register extract).",
    classification: "RESTRICTED",
    summary:
      "ARC-010 drafted ten lines and issued nine. Line 07 is absent, not redacted, and the Directorate calls the summary complete. The omission is the only clue in the document that was never written down.",
  },
  {
    id: "DSC-002",
    name: "The Constant Ratio",
    clue: "A structure that returns three distances from three coplanar stations.",
    condition: { type: "visit", target: "/anomalies/cartesian-monolith" },
    reward: "Adds the geometric constant to your discovery record.",
    classification: "CLASSIFIED",
    summary:
      "The Monolith's measured ratio matches gateway geometry attributed to the Architects and a pre-Agency record from 2241. The same ratio is described by the Court as 'the constant'.",
  },
  {
    id: "DSC-003",
    name: "Read-Dependent Echo",
    clue: "An echo that changes when its records are read.",
    condition: { type: "scan", target: "SR-003" },
    reward: "Records the Echo's read-dependence alongside the Hymn's re-read discrepancy.",
    classification: "RESTRICTED",
    summary:
      "Scanning the Hourglass Echo region shows causal lag varying in step with archive re-read cycles. Two separate systems now appear to respond to being read.",
  },
  {
    id: "DSC-004",
    name: "Relay Ghost",
    clue: "A packet that repeats from a relay the expedition never reached.",
    condition: { type: "visit", target: "/missions/the-long-silence" },
    reward: "Unlocks case OMEGA-002 evidence EV-002B (repetition log).",
    classification: "CLASSIFIED",
    summary:
      "The Long Silence relay was outside the expedition's route and has no recorded power source. Its repeated emissions are identical, which corrupted packets do not do.",
  },
  {
    id: "DSC-005",
    name: "The Second Transcript",
    clue: "A Monolith emission with two mutually hostile readings.",
    condition: { type: "visit", target: "/transmissions/monolith-key" },
    reward: "Notes the Court's correction in your record.",
    classification: "CLASSIFIED",
    summary:
      "The agency's transcript and the Court's agree on one symbol. If the emission is a dialogue, the archive has been reading one side of it.",
  },
  {
    id: "DSC-006",
    name: "Expedition 09",
    clue: "A pre-Agency expedition numbered nine, and a modern mission with the same internal number.",
    condition: { type: "visit", target: "/chronicles/2712-expedition-09" },
    reward: "Unlocks case OMEGA-001 evidence EV-001C (manifest fragment).",
    classification: "CLASSIFIED",
    summary:
      "The 2712 expedition vanished; the modern Long Silence carries the same internal sequence number. The Directorate calls the match coincidental and declines to release the modern number.",
  },
  {
    id: "DSC-007",
    name: "The Unlisted File",
    clue: "A denial citing a file that is not in the registry.",
    condition: { type: "chapter", target: "ST-02" },
    reward: "Unlocks case OMEGA-002 evidence EV-002D (third denial).",
    classification: "RESTRICTED",
    summary:
      "The third denial of Commander Talv's recovery request cites a file identifier absent from the public registry. The same identifier appears in the relay found during the source investigation.",
  },
  {
    id: "DSC-008",
    name: "The Transfer Ledger",
    clue: "Two crew who are neither present nor missing.",
    condition: { type: "visit", target: "/anomalies/the-unregistered" },
    reward: "Unlocks case OMEGA-003 evidence EV-003C.",
    classification: "EYES ONLY",
    summary:
      "The Unregistered's sightings correlate with crew listed as transferred. Both transfer destinations are blank. The archive distinguishes 'transferred' from 'missing' without explaining why.",
  },
  {
    id: "DSC-009",
    name: "The Sealed Hypothesis",
    clue: "If the archive is the habitat, the entity is the occupant.",
    condition: { type: "case", target: "EV-003C" },
    reward: "Unlocks case OMEGA-003 evidence EV-003D (cover sheet).",
    classification: "EYES ONLY",
    summary:
      "The Intelligence Director's hypothesis that the Unregistered is a function of the archive's record-keeping was kept sealed after the fifth sighting, at her own request.",
  },
  {
    id: "DSC-010",
    name: "Not Ours to Publish",
    clue: "An unsigned production note inside a Directorate summary.",
    condition: { type: "case", target: "EV-001A" },
    reward: "Unlocks case OMEGA-001 evidence EV-001E (archival note).",
    classification: "TOP SECRET",
    summary:
      "A note in ARC-010's production file reads: 'line 07 is not ours to publish'. It is unsigned, and it means the missing line was deliberately withheld from the Directorate as well as from recruits.",
  },
  {
    id: "DSC-011",
    name: "The Chart That Agrees With Itself",
    clue: "A harbour chart that redraws toward the datum.",
    condition: { type: "journey", target: "GTW-004" },
    reward: "Unlocks Zero Point evidence ZPE-008 (Sorrow Reef chart phenomenon).",
    classification: "CLASSIFIED",
    summary:
      "A simulated jump through the Seam Mouth returns chart data for a harbour that agrees with the datum and with neither copy of itself. The discrepancy is filed as cartography, which is the archive's polite word for evidence.",
  },
  {
    id: "DSC-012",
    name: "Minutes Before the Signal",
    clue: "A founding packet dated before its own archive existed.",
    condition: { type: "journey", target: "GTW-005" },
    reward: "Unlocks Zero Point evidence ZPE-009 (pre-Agency founding packet).",
    classification: "EYES ONLY",
    summary:
      "The Monolith Door transit returns a calibration echo dated eleven minutes before Carrier Zero's first reception. The echo's constants match the founding survey — including the values it discarded.",
  },
  {
    id: "DSC-013",
    name: "The Unminuted Twelfth Minute",
    clue: "Eleven minutes of meeting, and a twelfth nobody minuted.",
    condition: { type: "journey", target: "GTW-008" },
    reward: "Unlocks Zero Point evidence ZPE-012 (attributed founding minutes).",
    classification: "TOP SECRET",
    summary:
      "A conditional-threshold return through the Locked Door carries, embedded in its navigation log, a timestamped interval with no event in it. The working group files the gap under ZP-004's condition and declines to fill it.",
  },
  {
    id: "DSC-014",
    name: "Silence, Answered",
    clue: "A threshold that answers a hail from inside the transit log.",
    condition: { type: "journey", target: "GTW-001" },
    reward: "Records the Silence transit echo in your discovery record.",
    classification: "RESTRICTED",
    summary:
      "The Silence gateway's transit echo includes a reply to a hail the crew insists was never sent that jump. Observation-dependent stability, the gateway file notes, cuts both ways.",
  },
  {
    id: "DSC-015",
    name: "Third Run, Logged",
    clue: "An evacuation count that returns one more than the manifest.",
    condition: { type: "journey", target: "GTW-010" },
    reward: "Notes the Furnace Vent count discrepancy alongside EXP-006.",
    classification: "CLASSIFIED",
    summary:
      "A Furnace Vent jump returns with the vessel's own log showing a third approach vector nobody flew that transit. The pattern matches the Last Ferry's unlogged run (EXP-006).",
  },
  {
    id: "DSC-016",
    name: "The Chair in the Photograph",
    clue: "An object present in the picture and absent from the list.",
    condition: { type: "visit", target: "/relics/the-counting-chair" },
    reward: "Adds the Counting Chair (REL-008) to your discovery record.",
    classification: "EYES ONLY",
    summary:
      "The chair is photographed correctly and inventoried incorrectly, every week, without variation. Your visit is recorded in both files — in one of them, under a name that is not yours.",
  },
  {
    id: "DSC-017",
    name: "The Null Signature",
    clue: "A transit return addressed to a receiver that does not exist yet.",
    condition: { type: "journey", target: "GTW-006" },
    reward: "Unlocks Outer Void record OVD-006 and Omniverse Chapter 05.",
    classification: "EYES ONLY",
    summary:
      "A Null Gate jump returns a routing acknowledgement for a gateway that has never been catalogued, addressed to this vessel, by name, nine minutes before departure. The Void keeps a list; this is now on it.",
  },
  {
    id: "DSC-018",
    name: "First Footing in the Void",
    clue: "The archive's map ends; the visit does not.",
    condition: { type: "visit", target: "/omniverse/outer-void" },
    reward: "Adds the Outer Void perimeter to your discovery record.",
    classification: "CLASSIFIED",
    summary:
      "Your presence in the Outer Void index is recorded by instruments that were switched off for the duration of the visit. The working group files the visit and the instruments under separate headings, which is the most honest filing available.",
  },
  {
    id: "DSC-019",
    name: "Something Moved",
    clue: "A structure no longer where the survey left it, with no evidence of motion.",
    condition: { type: "visit", target: "/omniverse/structures" },
    reward: "Unlocks PRESENCE Chapter 02 — Something Moved.",
    classification: "CLASSIFIED",
    summary:
      "The Unknown Structures registry records approaches that disagree with themselves. Visiting it with the discrepancy in mind is enough; the region does the rest.",
  },
  {
    id: "DSC-020",
    name: "Second Observer at the Eyepiece",
    clue: "Survey frames composed from a position nobody occupied.",
    condition: { type: "visit", target: "/omniverse/entities" },
    reward: "Unlocks PRESENCE Chapter 03 — The Second Observer.",
    classification: "EYES ONLY",
    summary:
      "The Unidentified Entities registry documents observers behind the observers. Reading it from the second position is, the archivist notes, also a position.",
  },
  {
    id: "DSC-021",
    name: "The Place That Remembers Forward",
    clue: "Evidence of events that have not happened yet, filed correctly.",
    condition: { type: "visit", target: "/omniverse/locations" },
    reward: "Unlocks PRESENCE Chapter 04 — The Place That Remembers.",
    classification: "TOP SECRET",
    summary:
      "Unknown Locations keeps records that describe the expedition's future in the past tense. Visiting the registry is sufficient; the places handle the rest.",
  },
  {
    id: "DSC-022",
    name: "Unwritten Evidence",
    clue: "Structures with no beginning, creator or identifiable purpose.",
    condition: { type: "visit", target: "/omniverse/phenomena" },
    reward: "Unlocks PRESENCE Chapter 05 — The Unwritten.",
    classification: "EYES ONLY",
    summary:
      "The Unexplained Phenomena archive refuses its own categories in the correct order. The discovery is granted to careful readers; the refusal is the evidence.",
  },
  {
    id: "DSC-023",
    name: "It Noticed",
    clue: "The attention gradient reverses: the registry reads back.",
    condition: { type: "visit", target: "/omniverse/presence" },
    reward: "Unlocks PRESENCE Chapter 06 — The Presence.",
    classification: "EYES ONLY",
    summary:
      "The Presence dossier is the Omniverse noticing it is being investigated. The discovery records the noticing. What noticed is left, correctly, without a name.",
  },
];

export function getDiscovery(id: string): Discovery | undefined {
  return discoveries.find((discovery) => discovery.id === id);
}
