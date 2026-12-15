/**
 * Interdimensional Travel Simulator logic. Pure and deterministic: the same
 * route always produces the same outcome, so discoveries are lore-consistent
 * across visits instead of randomly invented per session.
 */

export interface TravelFinding {
  title: string;
  text: string;
  /** Existing archive record this finding cross-references, when one applies. */
  recordId?: string;
}

export const TRAVEL_STAGES = [
  {
    id: "pre-departure",
    label: "Stage 1 — Pre-Departure",
    lines: [
      "Verifying destination against the registry datum…",
      "Gateway status check requested from the far lock…",
      "Travel restrictions reviewed against the mission file…",
    ],
  },
  {
    id: "preparation",
    label: "Stage 2 — Gateway Preparation",
    lines: [
      "Energy synchronisation in progress…",
      "Dimensional alignment holding within tolerance…",
      "Navigation lock confirmed against the far-side beacon…",
    ],
  },
  {
    id: "activation",
    label: "Stage 3 — Gateway Activation",
    lines: [
      "Threshold aperture forming…",
      "Energy field nominal; distortion readings expected…",
      "Transit window open. Committing vessel.",
    ],
  },
  {
    id: "transit",
    label: "Stage 4 — Dimensional Transit",
    lines: [
      "In transit. Local physics held by gateway envelope…",
      "Navigation diagnostics nominal…",
      "Hold all stations. Reading the far side now…",
    ],
  },
  {
    id: "arrival",
    label: "Stage 5 — Arrival",
    lines: [
      "Far-side lock acquired. Exit vector clean…",
      "Stability report compiling…",
      "Welcome to the other side of the door.",
    ],
  },
] as const;

/** Gateway ID → explorer Discovery unlocked by a jump through that gateway. */
export const GATEWAY_DISCOVERIES: Record<string, string> = {
  "GTW-001": "DSC-014",
  "GTW-004": "DSC-011",
  "GTW-005": "DSC-012",
  "GTW-008": "DSC-013",
  "GTW-010": "DSC-015",
};

/**
 * Deterministic, lore-aware unexpected findings. Selection is a hash of the
 * full route, so a given jump always returns the same discovery.
 */
export const TRAVEL_FINDINGS: TravelFinding[] = [
  {
    title: "Unidentified Transmission",
    text: "A narrow-band transmission resolves during transit with no registered source — nine minutes of structured audio, then carrier loss. The recording is filed for the Decoder desk.",
    recordId: "TRX-001",
  },
  {
    title: "Abandoned Structure",
    text: "Far-side lock passes a derelict relay structure that matches no registry silhouette. The survey office has flagged it for the Lost Worlds programme.",
    recordId: "STA-005",
  },
  {
    title: "Unexplained Energy Signature",
    text: "A harmonic signature rides the transit envelope for eleven seconds and matches no catalogued energy class. The working group has requested the raw trace.",
    recordId: "ANO-004",
  },
  {
    title: "Unregistered Reading",
    text: "Transit sensors log a crew-shaped presence in the dead band — the same band the Unregistered sightings cluster in. No crew member reports anything unusual, which is itself filed.",
    recordId: "ANO-007",
  },
  {
    title: "Hidden Geometry",
    text: "The far-side geometry returns the Cartesian ratio from three independent stations. The Monolith file is cross-referenced; the Court's transcript office has been notified by routine post.",
    recordId: "ANO-006",
  },
  {
    title: "Conditional Log Entry",
    text: "The ship's log acquires an embedded condition none of the crew wrote: a destination the door will accept. Threshold Studies has seen this handwriting before.",
    recordId: "GTW-008",
  },
  {
    title: "Counting Discrepancy",
    text: "Arrival muster returns one fewer than departure muster — with every crew member present, accounted for, and photographed. The manifest office opens a pattern file.",
    recordId: "ANO-008",
  },
  {
    title: "Clean Transit",
    text: "No anomalies. The envelope holds, the clocks agree, and the crew lands in the correct order. The Quiet Office files clean transits carefully; they are rarer than they should be.",
  },
];

function hashString(input: string): number {
  let value = 0;
  for (const character of input) value = (value * 31 + character.charCodeAt(0)) >>> 0;
  return value;
}

/** Deterministic finding for a complete route configuration. */
export function outcomeFor(routeKey: string): TravelFinding {
  const finding = TRAVEL_FINDINGS[hashString(routeKey) % TRAVEL_FINDINGS.length];
  return finding ?? TRAVEL_FINDINGS[TRAVEL_FINDINGS.length - 1] as TravelFinding;
}

export interface VesselCompatibility {
  status: "CLEARED" | "ADVISORY" | "BLOCKED";
  note: string;
}

/**
 * Compatibility rule, applied in order: an explicit threshold-incapable
 * engineering profile blocks the jump; interceptor-class hulls get an
 * advisory; everything else clears with its catalogued compatibility note.
 */
export function compatibilityFor(
  shipClass: string,
  compatibility: string | null,
  limitations: string[] | null,
): VesselCompatibility {
  const text = `${compatibility ?? ""} ${(limitations ?? []).join(" ")}`;
  if (text.includes("Threshold-incapable")) {
    return {
      status: "BLOCKED",
      note: "This hull cannot transit thresholds alone (catalogued engineering limitation). Assign a carrier escort or choose another vessel.",
    };
  }
  if (shipClass.includes("INTERCEPTOR")) {
    return {
      status: "ADVISORY",
      note: "Interceptor airframes are rated for short transits only. Longer jumps require mission-directorate waiver.",
    };
  }
  return {
    status: "CLEARED",
    note: compatibility ?? "Catalogued as threshold-capable under standard agency protocols.",
  };
}
