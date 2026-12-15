import type { SenateTreaty, SenateVote, TradeRoute } from "@/lib/types";

/**
 * Interstate commerce. Prices and tariffs are fictional and are not linked to
 * any real market, currency or payment system.
 */
export const tradeRoutes: TradeRoute[] = [
  {
    id: "TRD-001",
    name: "Aetheris–Meridian Neutronite Run",
    fromCityId: "CITY-005",
    toCityId: "CITY-007",
    commodityIds: ["RES-001", "RES-004"],
    operatorFactionId: "FAC-006",
    risk: "MODERATE",
    status: "OPEN",
    description:
      "The busiest freight lane in the Veyron Galaxy. Aetheris lifts the cargo, Meridian Anchorage stores it, and Tidewell guarantees the water that keeps the crews alive.",
  },
  {
    id: "TRD-002",
    name: "Calyx–Elysium Light Lane",
    fromCityId: "CITY-002",
    toCityId: "CITY-010",
    commodityIds: ["RES-004", "RES-001"],
    operatorFactionId: "FAC-006",
    risk: "LOW",
    status: "OPEN",
    description:
      "Calibration data and refined photonic components move under Lumen escort. The lane is quiet because the Lumen consider noise a form of waste.",
  },
  {
    id: "TRD-003",
    name: "Vurr Xenite Conduit",
    fromCityId: "CITY-006",
    toCityId: "CITY-010",
    commodityIds: ["RES-006", "RES-001"],
    operatorFactionId: "FAC-009",
    risk: "HIGH",
    status: "RESTRICTED",
    description:
      "A quota lane for xenite and brood resin. Every shipment is inspected twice: once by the Kharvex and once by the Bastion League, which trusts the Kharvex less.",
  },
  {
    id: "TRD-004",
    name: "Tidewell–Aetheris Water Line",
    fromCityId: "CITY-007",
    toCityId: "CITY-005",
    commodityIds: ["RES-004"],
    operatorFactionId: "FAC-010",
    risk: "LOW",
    status: "OPEN",
    description:
      "Nyrathi couriers move treated water and resonance equipment between the two neutral ports. The route is slow, reliable and deliberately unprofitable.",
  },
  {
    id: "TRD-005",
    name: "Veyron–Helion Quantum Line",
    fromCityId: "CITY-001",
    toCityId: "CITY-008",
    commodityIds: ["RES-003", "RES-005"],
    operatorFactionId: "FAC-006",
    risk: "HIGH",
    status: "CONTESTED",
    description:
      "Quantum ore moves from Veyre brokers to Solariith refineries. The lane is contested because the Conclave sets the price and the Combine sets the schedule.",
  },
  {
    id: "TRD-006",
    name: "The Unlisted Route",
    fromCityId: "CITY-010",
    toCityId: "CITY-006",
    commodityIds: ["RES-006"],
    operatorFactionId: "FAC-011",
    risk: "SEVERE",
    status: "CONTESTED",
    description:
      "A Shard Cartel route that appears in no charter and carries xenite without a quota stamp. The Combine denies it exists. The Cartel prices it openly.",
  },
  {
    id: "TRD-007",
    name: "Obsidian Survey Supply",
    fromCityId: "CITY-005",
    toCityId: "CITY-003",
    commodityIds: ["RES-001", "RES-004"],
    operatorFactionId: "FAC-010",
    risk: "MODERATE",
    status: "RESTRICTED",
    description:
      "A supply run to the Oruun city, licensed under the Nhar'Keth survey accord. Cargo is limited to structural materials and lift gas; nothing living is permitted inward.",
  },
  {
    id: "TRD-008",
    name: "The Closed Court Line",
    fromCityId: "CITY-004",
    toCityId: "CITY-002",
    commodityIds: ["RES-003"],
    operatorFactionId: "FAC-006",
    risk: "HIGH",
    status: "CLOSED",
    description:
      "A pre-2855 energy lane between the Obsidian Citadel and Calyx. The Court closed it without explanation; Meridian still lists it as 'seasonal'.",
  },
];

/** Senate voting record. Votes are cast by civilizations and factions. */
export const senateVotes: SenateVote[] = [
  {
    id: "SEN-001",
    motion: "Ratify the Elysium Accord on threshold transit",
    result: "PASSED / 6 for, 2 against, 3 abstained",
    date: "2853",
    for: ["CIV-001", "CIV-004", "CIV-007", "CIV-009", "FAC-005", "FAC-010"],
    against: ["CIV-003", "FAC-009"],
    abstained: ["CIV-002", "CIV-005", "CIV-008"],
    note: "The Court's opposition was procedural rather than substantive; it objected to the Accord's definition of 'transit'.",
  },
  {
    id: "SEN-002",
    motion: "Recognise the Shard Collective as a member body",
    result: "PASSED / 7 for, 1 against, 3 abstained",
    date: "2855",
    for: ["CIV-001", "CIV-004", "CIV-007", "CIV-008", "CIV-010", "FAC-005", "FAC-010"],
    against: ["FAC-009"],
    abstained: ["CIV-002", "CIV-003", "CIV-005"],
    note: "The Collective was admitted as a bloc of eleven cluster votes, a compromise that satisfied nobody and produced a workable quorum.",
  },
  {
    id: "SEN-003",
    motion: "Condemn the Kharvex second brood-fleet movement",
    result: "FAILED / 3 for, 4 against, 4 abstained",
    date: "2857",
    for: ["FAC-009", "FAC-005", "CIV-003"],
    against: ["CIV-006", "CIV-007", "FAC-010", "CIV-004"],
    abstained: ["CIV-001", "CIV-002", "CIV-005", "CIV-008"],
    note: "The Nyrathi argued that a nursery movement cannot be condemned before it is translated. The motion's sponsors called that a technicality.",
  },
  {
    id: "SEN-004",
    motion: "Authorise joint control of the Silence threshold",
    result: "FAILED / 2 for, 6 against, 3 abstained",
    date: "2857",
    for: ["FAC-009", "CIV-003"],
    against: ["CIV-001", "CIV-004", "CIV-005", "CIV-007", "CIV-008", "FAC-010"],
    abstained: ["CIV-002", "CIV-009", "FAC-005"],
    note: "The Court blocked the motion it had earlier proposed. Its stated reason was that the threshold's ownership could not be established; its actual reason is not recorded.",
  },
  {
    id: "SEN-005",
    motion: "Admit the Ascendants as an observer delegation",
    result: "FAILED / 2 for, 5 against, 4 abstained",
    date: "2855",
    for: ["CIV-001", "FAC-010"],
    against: ["CIV-003", "CIV-004", "FAC-009", "FAC-005", "CIV-006"],
    abstained: ["CIV-002", "CIV-007", "CIV-008", "CIV-009"],
    note: "The Ascendants' founding civilisation could not be verified. Their offer to supply the Senate with a complete copy of their history was declined.",
  },
  {
    id: "SEN-006",
    motion: "Ban dimensional shear weapons",
    result: "PASSED / 8 for, 0 against, 3 abstained",
    date: "2855",
    for: ["CIV-001", "CIV-003", "CIV-004", "CIV-005", "CIV-007", "CIV-008", "CIV-010", "FAC-010"],
    against: [],
    abstained: ["CIV-006", "CIV-009", "FAC-005"],
    note: "The ban passed without an enforcement clause. Three powers are believed to possess working units; none has been inspected.",
  },
  {
    id: "SEN-007",
    motion: "Recognise the Outer Council register as authoritative",
    result: "FAILED / 1 for, 5 against, 5 abstained",
    date: "2856",
    for: ["FAC-005"],
    against: ["CIV-003", "CIV-004", "FAC-009", "FAC-010", "CIV-001"],
    abstained: ["CIV-002", "CIV-005", "CIV-006", "CIV-007", "CIV-009"],
    note: "The Council's register contains entries the Senate cannot verify. The vote was less about the register than about the Council's influence.",
  },
  {
    id: "SEN-008",
    motion: "Open the Thousand Markets to unlicensed freight",
    result: "FAILED / 4 for, 5 against, 2 abstained",
    date: "2856",
    for: ["FAC-010", "FAC-011", "CIV-007", "CIV-008"],
    against: ["FAC-006", "CIV-001", "CIV-003", "FAC-009", "CIV-009"],
    abstained: ["CIV-002", "CIV-004"],
    note: "Introduced during the blockade. The Combine's opposition was expected; the Court's was not.",
  },
];

export const senateTreaties: SenateTreaty[] = [
  {
    id: "TRT-001",
    name: "Lumen Treaty",
    parties: ["I.E.A.", "CIV-001"],
    status: "RATIFIED",
    signed: "2849",
    summary:
      "The agency's oldest working alliance: corridor access in exchange for raw coordinate data. The treaty's calibration annex made the first threshold crossing survivable.",
  },
  {
    id: "TRT-002",
    name: "Elysium Accord",
    parties: ["I.E.A.", "CIV-001", "CIV-004", "CIV-007", "CIV-009", "FAC-005", "FAC-010"],
    status: "RATIFIED / ENFORCEMENT LIMITED",
    signed: "2853",
    summary:
      "Establishes threshold transit rules, protected-status transponders and the neutral status of Elysium Station. The Accord has no enforcement mechanism; it relies on signatories not wanting to break it.",
  },
  {
    id: "TRT-003",
    name: "Breakwater Accord",
    parties: ["I.E.A.", "CIV-006", "FAC-009"],
    status: "IN FORCE / MONITORED",
    signed: "2855",
    summary:
      "Ends the Breakwater incident with a shared chemical-signal protocol, a xenite quota and a non-human embassy on Vurr. The second brood-fleet is testing it.",
  },
  {
    id: "TRT-004",
    name: "Tidewell Arbitration Charter",
    parties: ["CIV-007", "FAC-006", "FAC-010", "FAC-011"],
    status: "IN FORCE",
    signed: "2856",
    summary:
      "Creates the arbitration process that ended the Thousand Markets Blockade. The Charter is deliberately silent on what happens when a party refuses the ruling.",
  },
  {
    id: "TRT-005",
    name: "Non-Construction Accord (Singularity)",
    parties: ["I.E.A.", "CIV-009"],
    status: "RATIFIED",
    signed: "2856",
    summary:
      "The I.E.A. agrees not to build a Singularity Reactor. The Conclave agrees to continue supplying Quantum Cores and to notify the agency of any containment failure within one cycle.",
  },
];
