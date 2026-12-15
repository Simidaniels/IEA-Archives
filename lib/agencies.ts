/** Static, non-record agency facts used by the homepage and the Agency file. */

export const agencies = {
  operationsImageAlt: "A dense field of distant galaxies representing the agency's deep survey operations",
  founding: "2847",
  directorate: [
    { name: "Director Ilsa Varn", role: "Director of the Agency", clearance: "EYES ONLY", note: "Signed the containment directive (ARC-008). Never gives verbal briefings." },
    { name: "Deputy Oren Talv", role: "Deputy Director, Operations", clearance: "TOP SECRET", note: "Oversaw the embargo of Silence crossings after First Light." },
    { name: "Chief Sera Ilan", role: "Head of Anomaly Containment", clearance: "TOP SECRET", note: "Author of the incident report on the lost expedition (ARC-005)." },
    { name: "Analyst Po Meridian", role: "Lead, Signal Analysis Cell", clearance: "RESTRICTED", note: "Author of the Null Choir translation notes (ARC-006)." },
    { name: "Archivist Nia Ten", role: "Keeper of the Archive", clearance: "RESTRICTED", note: "Maintains the cross-index. Declines to discuss the missing line in ARC-010." },
  ],
  divisions: [
    { code: "CSD", name: "Continuum Survey Division", remit: "Maps realities and galaxies. Calibrates every instrument against the Lumen treaty standard. Most recruits begin here." },
    { code: "ACO", name: "Anomaly Containment Office", remit: "Holds the Overlap, monitors the Silence, and maintains the anchor lattice. Consumes the largest share of agency resources." },
    { code: "CTD", name: "Contact & Treaty Directorate", remit: "Negotiates with civilizations. Has one ratified treaty to its name and several negotiations best described as ongoing." },
    { code: "SAC", name: "Signal Analysis Cell", remit: "Decodes transmissions, translates the untranslatable, and keeps the recordings of things that should not have a source." },
    { code: "FOC", name: "Field Operations Command", remit: "Runs missions. Clears expeditions. Files the reports nobody wants to write and archives the ones that never returned." },
  ],
  classifications: [
    { level: "OPEN", meaning: "Freely available to recruits and the public archive.", color: "#7df3c0" },
    { level: "RESTRICTED", meaning: "Available to recruits with Tier 1 clearance. Standard archive material.", color: "#4de8ff" },
    { level: "CLASSIFIED", meaning: "Available on assignment only. Reading without authorisation is a breach.", color: "#c8a4ff" },
    { level: "TOP SECRET", meaning: "Directorate and named officers only. Sealed written record required.", color: "#ff9bd5" },
    { level: "EYES ONLY", meaning: "Named recipients. The archive does not acknowledge that the file exists.", color: "#ff6b6b" },
  ],
  timeline: [
    { year: "2846", event: "A wormhole is detected at the rim of the Void Frontier. It is named the Silence before anyone knows why." },
    { year: "2847", event: "Carrier Zero is received. The I.E.A. is chartered and the archive is founded." },
    { year: "2849", event: "First contact with the Lumen Assembly. The Lumen Treaty is ratified after eleven months." },
    { year: "2850", event: "The Overlap seam is detected on the baseline border. The Forgotten Dimension is catalogued." },
    { year: "2851", event: "The Glass Fault survey recommends paired observers. The recommendation is shelved." },
    { year: "2852", event: "The Long Silence is lost in the Glass Fault. Its final packet repeats the Carrier Zero coordinate." },
    { year: "2853", event: "First Light crosses the Silence. The Choir Hymn is received." },
    { year: "2854", event: "Ghost Protocol is partially declassified. The Unregistered enters the record." },
    { year: "2855", event: "The Overlap exceeds its containment model. ARC-008 reclassifies it as an active incident." },
    { year: "2856", event: "The Unregistered is sighted twice more. No sensors agree." },
    { year: "2857", event: "Cycle 09. The archive is opened to new recruits." },
  ],
} as const;
