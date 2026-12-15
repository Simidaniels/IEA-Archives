import type { ZeroPointFile } from "@/lib/types";

/**
 * The Zero Point investigation. A standalone lore thread: the files are not a
 * catalogue of places but a sequence of findings about one unanswered question.
 */
export const zeroPointFiles: ZeroPointFile[] = [
  {
    id: "ZP-001",
    title: "The Zero Point",
    classification: "EYES ONLY",
    era: "2847 — present",
    summary:
      "Every reality in the archive is measured from a coordinate the agency calls the Zero Point. The coordinate was not chosen. It was where Carrier Zero said to start.",
    body: [
      "The Zero Point is the reference datum of the entire multiverse archive. It is not the Origin, although the Origin is measured from it. It is not a place, although it has coordinates. It is the point from which Carrier Zero's repeating signal appears to have been transmitted, and the agency has never sent anything there because it has never established that there is a 'there' to send to.",
      "The coordinate was adopted in 2847 because the first survey needed an origin and the signal provided one. The decision took eleven minutes. Every subsequent measurement, every gateway calibration and every reality classification is indexed against a point that no instrument has ever directly observed.",
      "In 2854, a routine recalculation found that the Zero Point had moved by 0.4 millimetres. The movement matched the border shear at the Origin's UNI-002 interface. Either the datum is drifting with the seam, or the seam is anchored to the datum. The Directorate has not published the recalculation.",
    ],
    evidence: [
      "Carrier Zero repeating coordinate (TRX-001 / ANO-004).",
      "0.4 mm drift measured in 2854; matches UNI-001 border shear.",
      "No direct observation of the Zero Point has ever been recorded.",
    ],
    linkedIds: ["TRX-001", "ANO-004", "UNI-001", "UNI-010", "BLK-001"],
  },
  {
    id: "ZP-002",
    title: "The Nine-Minute Duplicate",
    classification: "TOP SECRET",
    era: "2847 / discovered 2851",
    summary:
      "Carrier Zero was received twice. The public record contains one reception. The earlier event was filed as the later one, and the agency has been building its chronology on the wrong order ever since.",
    body: [
      "The duplicate was found in the Black Archive copy of the founding file: two detections, identical content, nine minutes apart, with the earlier one filed second. The discovery was classified within a day. The official explanation is an instrument timing fault, which is plausible, tidy and contradicted by the fact that the two detections were made by different instruments.",
      "If the earlier event is genuinely earlier, then the signal was received before the agency's array was calibrated to receive it. If the later event is genuinely a repeat, then the signal has a mechanism for repeating that the archive has never detected. Either reading changes what Carrier Zero is.",
      "The nine-minute interval recurs in other records: the Ninth Line's audio delay, the Vanguard's third evacuation run, and the timestamp offset in the Locked Door's rewritten logs. The Zero Point working group treats the recurrence as the thread that connects the cases. The Directorate treats it as a filing coincidence.",
    ],
    evidence: [
      "Two detections, nine minutes apart, different instruments.",
      "Public chronology lists the later detection as the first.",
      "Nine-minute offsets recur across three unrelated incidents.",
    ],
    linkedIds: ["BLK-001", "EXP-001", "EXP-006", "ENT-006", "ANO-004"],
  },
  {
    id: "ZP-003",
    title: "The Missing Line",
    classification: "RESTRICTED",
    era: "2857",
    summary:
      "ARC-010 was drafted with ten numbered lines and issued with nine. Line 07 was not redacted; it was never present in the issued copy. The missing line is the only clue the document contains.",
    body: [
      "The Cycle 09 Status Summary is the agency's routine public account of its own operations. It is drafted by Archive Control, reviewed by the Directorate and issued to recruits. The 2857 edition has ten line numbers and nine entries. Line 07 is absent from every issued copy and present in the production file as a gap.",
      "The production file contains a note that was not issued with the summary: 'line 07 is not ours to publish'. The note is unsigned. It implies that the line existed, that someone outside the Directorate knew about it, and that the decision to withhold it was made by a party the Directorate does not control.",
      "The working hypothesis is that line 07 described the Zero Point recalculation or the Ninth Line manifest correction. Both are subjects the Directorate has classified. Neither has been confirmed. The missing line is therefore not evidence of a cover-up; it is evidence that the cover-up has an editor the agency did not appoint.",
    ],
    evidence: [
      "ARC-010 contains ten line numbers and nine entries.",
      "Production-file note: 'line 07 is not ours to publish'.",
      "The note is unsigned and does not match any Directorate redaction standard.",
    ],
    linkedIds: ["ARC-010", "BLK-002", "BLK-003", "UNI-010"],
  },
  {
    id: "ZP-004",
    title: "The Door Condition",
    classification: "EYES ONLY",
    era: "2856 — present",
    summary:
      "The Locked Door will open when the agency decides what it is for. Three answers have been drafted. The recommended answer is a refusal, and the recommendation is unsigned.",
    body: [
      "The threshold catalogued as GTW-008 behaves less like a gateway than like a counterparty. It returns probes intact and rewrites their navigation logs to describe a destination they did not visit. Each rewritten log carries the same embedded condition: the door opens when the agency decides what it is for.",
      "The condition is not a riddle. The Threshold Studies Group reads it as a request for a destination — a statement of purpose specific enough for the door to act on. Three draft answers exist: exploration, containment, and a blank answer containing an unidentified coordinate. None has been sent.",
      "The fourth draft is a refusal. Its author argues that a door requiring a purpose is a door that intends to use one, and that the agency should decline to supply a purpose it cannot control. The draft is not signed. The Directorate has not scheduled a vote.",
    ],
    evidence: [
      "Three probes returned with altered destination logs.",
      "All three logs carry the same embedded condition.",
      "Three draft answers exist; a fourth, unsigned, recommends refusal.",
    ],
    linkedIds: ["GTW-008", "ENT-006", "BLK-006", "UNI-006", "EXP-001"],
  },
  {
    id: "ZP-005",
    title: "The Archive Occupant",
    classification: "TOP SECRET",
    era: "2854 — present",
    summary:
      "The Unrecorded appears only after a place is catalogued. The sealed hypothesis says the entity is a function of the archive, not an inhabitant of the places the archive records.",
    body: [
      "The Unrecorded has been seen five times, in five unrelated locations, with five different silhouettes and one identical signal burst. The pattern is consistent enough to rule out a hoax and inconsistent enough to rule out a species. The sealed hypothesis proposes a third option: the entity is what the archive produces when it converts an unobserved place into an entry.",
      "If the hypothesis is correct, the I.E.A. is not discovering the Unrecorded. It is generating it, one record at a time, and every survey expands its habitat. The ethical implication is severe: the agency's core activity may be creating the thing it is trying to study.",
      "The hypothesis was filed by the officer who first sighted the entity. The Intelligence Director kept it sealed after the fifth sighting at her own request. The Zero Point working group has requested access twice and been refused twice.",
    ],
    evidence: [
      "Five sightings, five silhouettes, one identical burst.",
      "Entity appears after cataloguing, not before.",
      "Sealed hypothesis filed by the first observer.",
    ],
    linkedIds: ["ENT-005", "ANO-007", "BLK-002", "UNI-010"],
  },
  {
    id: "ZP-006",
    title: "The Answer Not Sent",
    classification: "EYES ONLY",
    era: "2857 — open",
    summary:
      "The Zero Point investigation has produced one actionable finding: the agency should stop measuring from a datum it has never observed. The finding has not been sent to the Directorate.",
    body: [
      "After six years and four classified sub-files, the Zero Point working group has reached a conclusion that is less dramatic than its evidence. The datum is unreliable. It was adopted from an unverified signal in eleven minutes, it has drifted, and every classification in the archive inherits its uncertainty.",
      "The group's recommendation is not to abandon the archive. It is to re-anchor the survey grid to a directly observed point and re-index the catalogue. The re-indexing would take four years, invalidate an unknown number of diplomatic measurements and require the Senate to accept a new reference frame. The recommendation is technically sound and politically impossible.",
      "The unsigned refusal draft in ZP-004 and the missing line in ZP-003 both point at the same conclusion: someone outside the Directorate has already decided that the datum will not be re-anchored. The working group does not know who. The file ends with a sentence that is not a recommendation: 'We are not the first to measure from here.'",
    ],
    evidence: [
      "The Zero Point datum has never been directly observed.",
      "A 0.4 mm drift has been measured and not published.",
      "Re-anchoring would invalidate diplomatic measurements across the Senate.",
    ],
    linkedIds: ["UNI-010", "UNI-001", "BLK-002", "FAC-005", "ARC-010"],
  },
];

export const zeroPointTimeline = [
  { year: "2847", entry: "Carrier Zero received. The signal's coordinate is adopted as the archive datum after eleven minutes." },
  { year: "2851", entry: "A second, earlier reception is found in the Black Archive. The duplicate is classified." },
  { year: "2854", entry: "The datum is measured as having moved 0.4 mm, matching border shear at the Origin." },
  { year: "2856", entry: "The Locked Door returns probes with a condition embedded in their logs." },
  { year: "2857", entry: "ARC-010 is issued with ten line numbers and nine entries. Line 07 is missing." },
] as const;
