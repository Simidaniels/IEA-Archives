import type { Manufacturer } from "@/lib/types";

/**
 * Spacecraft manufacturers. A standalone dataset (like trade routes): vessels
 * reference manufacturers by ID where their builder is known, and older hulls
 * keep their free-text builder strings for compatibility.
 */
export const manufacturers: Manufacturer[] = [
  {
    id: "MFR-001",
    name: "I.E.A. Fleet Yards",
    shortName: "Fleet Yards",
    specialty: "Mixed standard construction; threshold-capable fleet hulls",
    description:
      "The agency's own yards at the Agency spire and Elysium. Fleet Yards builds generalist hulls and integrates foreign subsystems — Lumen spines, Shard shields, Kharvex control buses — into agency frames. Every I.E.A. vessel in the registry is either a Fleet Yards build or a Fleet Yards refit, which the Yards regard as the same thing.",
    civilizationId: "CIV-001",
    shipyardLocationId: "STA-001",
    period: "2849 — present",
    status: "ACTIVE",
    notableClasses: ["EXPLORATION", "RESEARCH", "MILITARY", "DIPLOMATIC", "RECONNAISSANCE"],
  },
  {
    id: "MFR-002",
    name: "Lumen Assembly, Ring Six Photonic Works",
    shortName: "Ring Six",
    specialty: "Photon propulsion and reflective navigation systems",
    description:
      "Ring Six builds the photonic spines and sail assemblies behind most threshold vessels. Lumen hulls are not exported whole; instead the Assembly licenses propulsion frames and calibration tables, and fits them at Calyx. A Lumen drive is recognisable by its silence and by the calibration tables nobody else is allowed to read.",
    civilizationId: "CIV-001",
    shipyardLocationId: "CITY-002",
    period: "2849 — present",
    status: "ACTIVE",
    notableClasses: ["PROPULSION", "EXPLORATION", "CARRIER"],
  },
  {
    id: "MFR-003",
    name: "Solariith Conclave, House Vey-Orin Works",
    shortName: "Vey-Orin",
    specialty: "Stellar energy propulsion and ceramic containment hulls",
    description:
      "House Vey-Orin fabricates ceramic containment frames and quantum-core propulsion for the Conclave's own merchant fleet and for licensed export. Their cargo haulers are the largest civilian hulls in the archive and the only ones rated to carry unshielded quantum cores as freight.",
    civilizationId: "CIV-009",
    shipyardLocationId: "CITY-008",
    period: "c. 2600 — present",
    status: "ACTIVE",
    notableClasses: ["CARGO", "CARRIER", "ENERGY"],
  },
  {
    id: "MFR-004",
    name: "Kharvex Brood-Engineers, Vurr Third Ring",
    shortName: "Vurr Third Ring",
    specialty: "Biomechanical grafting and organic spacecraft",
    description:
      "Kharvex hulls are grown around a living control structure and flown by graft rather than console. The Third Ring's interceptors and nursery carriers are resurfaced, not repaired, and a retired Kharvex hull is composted into the brood-city rather than scrapped. Human crews describe the acceleration as being remembered by the ship.",
    civilizationId: "CIV-006",
    shipyardLocationId: "CITY-006",
    period: "c. 2400 — present",
    status: "ACTIVE",
    notableClasses: ["INTERCEPTOR", "CARRIER", "RECONNAISSANCE"],
  },
  {
    id: "MFR-005",
    name: "Shard Collective, Cluster Nine Composite Yards",
    shortName: "Cluster Nine",
    specialty: "Dimensional defence systems and composite hulls",
    description:
      "Cluster Nine developed the void shield and the composite ceramics behind most military hulls. Their yards assemble hulls from salvaged threshold debris, which gives Shard-built ships a reputation for arriving with memories of previous vessels. The Collective considers this a feature and lists it under provenance.",
    civilizationId: "CIV-004",
    period: "2850 — present",
    status: "ACTIVE",
    notableClasses: ["MILITARY", "DEFENCE", "CARGO"],
  },
  {
    id: "MFR-006",
    name: "The Architects (attributed)",
    shortName: "Architect Yards",
    specialty: "Dimensional navigation and gateway engineering",
    description:
      "No Architect yard has been found. The attribution covers structures and one recovered carrier whose construction predates every catalogued civilisation and whose systems remain partially inactive. Fleet Yards uses 'Architect' the way earlier surveyors used 'unknown': as a shelf label, not an explanation.",
    factionId: "FAC-001",
    period: "Unknown; recovered 2852",
    status: "UNKNOWN / INACTIVE",
    notableClasses: ["GATEWAY CARRIER", "DIMENSIONAL"],
  },
  {
    id: "MFR-007",
    name: "Ascendant Lineage Houses, Fabrication Consortium",
    shortName: "Lineage Consortium",
    specialty: "Autonomous intelligence and synthetic spacecraft",
    description:
      "The Consortium grows ceramic-skeleton hulls around autonomous lineage cores. Ascendant vessels require no crew, publish no manifests, and are refused docking at most Senate ports on sovereignty grounds that have more to do with their sensor suites than their weapons. The Consortium regards the refusal as a market signal and keeps building.",
    factionId: "FAC-004",
    period: "2854 — present",
    status: "ACTIVE / DOCKING RESTRICTED",
    notableClasses: ["AUTONOMOUS", "SURVEY"],
  },
  {
    id: "MFR-008",
    name: "Threxian Weave, Comb Bio-Fabrication",
    shortName: "Comb Bio-Fabrication",
    specialty: "Distributed computation and biological fabrication",
    description:
      "The Comb grows decision choruses for spacecraft that must reason faster than a single crew can deliberate. Weave-fitted vessels arbitrate their own priorities in chorus and record the outcome as an event rather than an argument, which makes their logs very fast and almost impossible to audit.",
    civilizationId: "CIV-008",
    shipyardLocationId: "CITY-009",
    period: "c. 2500 — present",
    status: "ACTIVE",
    notableClasses: ["RESEARCH", "COMPUTATION", "AUTONOMOUS"],
  },
];

export function getManufacturer(id: string): Manufacturer | undefined {
  return manufacturers.find((manufacturer) => manufacturer.id === id);
}
