import type { ScanRegion } from "@/lib/types";

export const scanRegions: ScanRegion[] = [
  {
    id: "SR-001",
    name: "Silence Rim",
    universeId: "UNI-005",
    description: "The threshold's outer shell, scanned from the embargo line. Returns are intermittent by order.",
    results: [
      { id: "SC-001A", label: "Threshold echo", classification: "Class-IV energy", threat: "HIGH", detail: "A returning echo of the probe's own carrier, delayed by four days." },
      { id: "SC-001B", label: "Unregistered mass", classification: "Gravimetric", threat: "MODERATE", detail: "Mass at the rim exceeds the wormhole's estimated throat mass by a factor the instruments refuse to state." },
      { id: "SC-001C", label: "Choir harmonic", classification: "Signal", threat: "UNKNOWN", detail: "A faint harmonic matching the Hymn's entry structure. No source direction." },
    ],
  },
  {
    id: "SR-002",
    name: "Glass Fault Edge",
    universeId: "UNI-004",
    description: "A paired-observer scan along the fracture boundary. Both records are retained, even when they disagree.",
    results: [
      { id: "SC-002A", label: "Strata offset", classification: "Spatial", threat: "SEVERE", detail: "The boundary is 40 metres from observer A and 2 kilometres from observer B. Both measurements are valid." },
      { id: "SC-002B", label: "Collective structure", classification: "Artificial", threat: "LOW", detail: "A Shard Collective arcology in two incompatible configurations at once." },
      { id: "SC-002C", label: "Relay signature", classification: "Technical", threat: "SEVERE", detail: "A powered relay matching the Long Silence repetition source. It is not where it appears to be." },
    ],
  },
  {
    id: "SR-003",
    name: "Hourglass Echo Field",
    universeId: "UNI-002",
    description: "A short-exposure scan from the Echo Watch boundary. Lag is expected. Agreement is not.",
    results: [
      { id: "SC-003A", label: "Causal lag", classification: "Temporal", threat: "HIGH", detail: "Lag tracks the archive's re-read cycle. The correlation is measured, not inferred." },
      { id: "SC-003B", label: "Veyre spindle", classification: "Structural", threat: "LOW", detail: "The spindle has realigned by eleven arc-seconds, matching the lag shift." },
      { id: "SC-003C", label: "Memory-negative residue", classification: "Semantic", threat: "MODERATE", detail: "The scan's own header has begun to lose proper nouns on re-read." },
    ],
  },
  {
    id: "SR-004",
    name: "Obsidian Centre",
    universeId: "UNI-003",
    description: "Remote scan of the Monolith's immediate volume, from outside the Court's stasis boundary.",
    results: [
      { id: "SC-004A", label: "Ranging divergence", classification: "Geometric", threat: "MODERATE", detail: "Three distances from coplanar stations. The divergence resolves as a passage under one assumption." },
      { id: "SC-004B", label: "Structured emission", classification: "Signal", threat: "HIGH", detail: "The Monolith Key repeats. Its first symbol matches the Court's transcript." },
      { id: "SC-004C", label: "Stasis gradient", classification: "Environmental", threat: "MODERATE", detail: "Change approaches zero at the boundary without ever reaching it." },
    ],
  },
  {
    id: "SR-005",
    name: "Void Frontier Deep",
    universeId: "UNI-005",
    description: "A deep-field scan beyond the Hymn Field. The star density is low enough that the scan mostly returns itself.",
    results: [
      { id: "SC-005A", label: "Null gate geometry", classification: "Artificial", threat: "UNKNOWN", detail: "An aperture whose proportions match a Hymn catalogue entry within instrument error." },
      { id: "SC-005B", label: "Biological signature", classification: "Unidentified", threat: "UNKNOWN", detail: "A signature that is either very large and distant or very small and close. The scan cannot localise it." },
      { id: "SC-005C", label: "Ancient technology", classification: "Unknown origin", threat: "LOW", detail: "A structure with the Architects' structural ratio, dormant, and older than the archive's oldest record." },
    ],
  },
  {
    id: "SR-006",
    name: "Baseline Border Seam",
    universeId: "UNI-001",
    description: "Scan of the Overlap seam from the anchor lattice. Read the sealed written record before filing.",
    results: [
      { id: "SC-006A", label: "Border shear", classification: "Spatial", threat: "SEVERE", detail: "Shear has crossed the second threshold. The lattice is compensating, not preventing." },
      { id: "SC-006B", label: "Memory residue", classification: "Semantic", threat: "SEVERE", detail: "The scan log lost one sentence between writing and reading. The sentence is not recoverable." },
      { id: "SC-006C", label: "Anchor integrity", classification: "Technical", threat: "MODERATE", detail: "Lumen-calibrated anchors hold. Two require recalibration before the next cycle." },
    ],
  },
];

export function getScanRegion(id: string): ScanRegion | undefined {
  return scanRegions.find((region) => region.id === id);
}
