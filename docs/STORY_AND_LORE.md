# Story & Lore — The Interdimensional Exploration Agency

> Internal canon bible. All content files must stay consistent with this document.

## Premise

In **2847**, a signal was detected originating from a reality that should not exist. It carried a partial map of several parallel universes and evidence that some realities were beginning to overlap. The **Interdimensional Exploration Agency (I.E.A.)** was founded in response.

The visitor is a **newly recruited explorer** granted limited access to the agency's classified archive. The story unfolds across sections; the full answer is never presented at once.

## Canon rules

- No Our Solar System, no Earth as a destination, no Mercury–Neptune, no conventional planet tourism or booking flow.
- All universes, galaxies, civilizations and anomalies below are fictional. Andromeda Prime is a fictional designation in our own dataset, not a travel destination.
- Maintain an atmosphere of institutional secrecy: redactions, clearance levels, incomplete translations, conflicting reports.
- Each record must link to at least two other real IDs via `relations`. Never invent IDs not listed here.
- Standalone systems (case files, story chapters, discoveries, scan regions, language registers) have their own typed IDs; their cross-references are validated by `npm run validate`.
- Mystery policy: TRX-001's final 0.3 seconds, the fate of MIS-004, the true nature of ANO-007, the identity of the Predecessor and the fate of Expedition 09 remain unresolved. Later arcs are hinted, not explained.
- Case files are evidence-gated: an evidence item is only readable once its discovery condition is met. Do not describe a sealed item as confirmed fact elsewhere.

## Master index (valid IDs only)

### Universes
| ID | Slug | Name | Designation | Notes |
| --- | --- | --- | --- | --- |
| UNI-001 | the-origin | The Origin | Baseline reality | Cradle of the I.E.A.; home of GAL-001 |
| UNI-002 | the-forgotten-dimension | The Forgotten Dimension | Memory-negative reality | Source of ANO-005 overlap; GAL-002 |
| UNI-003 | the-eternal-empire | The Eternal Empire | Stasis civilization | Eternal Court; GAL-003 |
| UNI-004 | the-fractured-reality | The Fractured Reality | Splintered continuum | ANO-002 Glass Fault; GAL-004 |
| UNI-005 | the-unknown | The Unknown | Unverified reality | Origin of TRX-001; GAL-005 |

### Galaxies
| ID | Slug | Name | Host universe |
| --- | --- | --- | --- |
| GAL-001 | andromeda-prime | Andromeda Prime | UNI-001 |
| GAL-002 | veyron-galaxy | Veyron Galaxy | UNI-002 |
| GAL-003 | obsidian-reach | Obsidian Reach | UNI-003 |
| GAL-004 | elysium-expanse | Elysium Expanse | UNI-004 |
| GAL-005 | void-frontier | Void Frontier | UNI-005 |

### Civilizations
| ID | Slug | Name | Species | Home | Galaxy | Contact |
| --- | --- | --- | --- | --- | --- | --- |
| CIV-001 | lumen-assembly | Lumen Assembly | Lumen | UNI-001 | GAL-001 | ACTIVE / treaty |
| CIV-002 | the-veyre | The Veyre | Veyr | UNI-002 | GAL-002 | MONITORED |
| CIV-003 | eternal-court | Eternal Court | Aeterni | UNI-003 | GAL-003 | CLASSIFIED |
| CIV-004 | shard-collective | Shard Collective | Sharded | UNI-004 | GAL-004 | CONTACT LOST |
| CIV-005 | null-choir | Null Choir | Null | UNI-005 | GAL-005 | UNCONFIRMED |

### Anomalies
| ID | Slug | Name | Category | Location |
| --- | --- | --- | --- | --- |
| ANO-001 | the-silence | The Silence | WORMHOLE | Rim of GAL-005 |
| ANO-002 | glass-fault | Glass Fault | DIMENSIONAL FRACTURE | GAL-004 / UNI-004 |
| ANO-003 | hourglass-echo | Hourglass Echo | TEMPORAL DISTORTION | GAL-002 |
| ANO-004 | carrier-zero | Carrier Zero | UNKNOWN SIGNAL | Unlocated |
| ANO-005 | the-overlap | The Overlap | REALITY OVERLAP | UNI-002 ↔ UNI-001 border |
| ANO-006 | cartesian-monolith | Cartesian Monolith | ANCIENT STRUCTURE | GAL-003 |
| ANO-007 | the-unregistered | The Unregistered | UNIDENTIFIED ENTITY | Multiple |

### Missions
| ID | Slug | Title | Destination | Status |
| --- | --- | --- | --- | --- |
| MIS-001 | first-light | First Light | GAL-005 | COMPLETED |
| MIS-002 | glass-run | Glass Run | ANO-002 | ACTIVE |
| MIS-003 | echo-watch | Echo Watch | ANO-003 | ACTIVE |
| MIS-004 | the-long-silence | The Long Silence | ANO-002 | CONTACT LOST |
| MIS-005 | obsidian-descent | Obsidian Descent | ANO-006 | COMPLETED |
| MIS-006 | ghost-protocol | Ghost Protocol | ANO-007 | CLASSIFIED |

### Archives
ARC-001 Initial Detection Report — Carrier Zero (2847)
ARC-002 Charter of the Interdimensional Exploration Agency (2847)
ARC-003 Lumen Treaty Transcript (2849)
ARC-004 Survey Log: Glass Fault (2851)
ARC-005 Incident Report: The Long Silence (2852)
ARC-006 Translation Notes: The Null Choir (2853)
ARC-007 Ghost Protocol: Declassified Extract (2854)
ARC-008 Overlap Containment Directive (2855)
ARC-009 Field Notes: The Unregistered (2856)
ARC-010 Cycle 09 Status Summary (2857)

### Transmissions
| ID | Slug | Title | Origin | Status |
| --- | --- | --- | --- | --- |
| TRX-001 | carrier-zero | Carrier Zero | UNI-005 | PARTIALLY DECODED |
| TRX-002 | the-counting | The Counting | GAL-002 / ANO-003 | DECODED |
| TRX-003 | court-invitation | Court Invitation | UNI-003 | TRANSLATED |
| TRX-004 | last-packet | Last Packet | MIS-004 / ANO-002 | CORRUPTED |
| TRX-005 | choir-hymn | Choir Hymn | CIV-005 / GAL-005 | PARTIALLY DECODED |
| TRX-006 | fracture-warning | Fracture Warning | ANO-005 | DECODED |
| TRX-007 | monolith-key | Monolith Key | ANO-006 | UNTRANSLATED |
| TRX-008 | unregistered-ping | Unregistered Ping | ANO-007 | UNRESOLVED |

### Personnel
| ID | Slug | Name | Position | Clearance |
| --- | --- | --- | --- | --- |
| PRS-001 | ilsa-varn | Ilsa Varn | Director of the Agency | EYES ONLY |
| PRS-002 | oren-talv | Oren Talv | Chief Exploration Commander | TOP SECRET |
| PRS-003 | sera-ilan | Sera Ilan | Intelligence Director | TOP SECRET |
| PRS-004 | po-meridian | Po Meridian | Chief Scientist, Signal Analysis Cell | RESTRICTED |
| PRS-005 | kael-rusk | Kael Rusk | Dimensional Engineer | RESTRICTED |
| PRS-006 | veyra-solenne | Veyra Solenne | Alien Relations Specialist | RESTRICTED |
| PRS-007 | dax-corven | Dax Corven | Senior Field Operative | CLASSIFIED |

### Factions
| ID | Slug | Name | Origin | Threat |
| --- | --- | --- | --- | --- |
| FAC-001 | the-architects | The Architects | Unknown; pre-dates the baseline archive | UNKNOWN |
| FAC-002 | the-sovereign-collective | The Sovereign Collective | Multi-reality polity | HIGH |
| FAC-003 | the-voidborn | The Voidborn | Beyond mapped dimensions | UNKNOWN |
| FAC-004 | the-ascendants | The Ascendants | Unknown; architecture in two realities | MODERATE |
| FAC-005 | the-outer-council | The Outer Council | Unknown; active since before 2189 | LOW |

### Gateways
| ID | Slug | Name | Route | Travel status |
| --- | --- | --- | --- | --- |
| GTW-001 | the-silence | The Silence | UNI-001 → UNI-005 | RESTRICTED |
| GTW-002 | court-threshold | Court Threshold | UNI-001 → UNI-003 | OPEN |
| GTW-003 | glass-passage | Glass Passage | UNI-004 → UNI-002 | UNSTABLE |
| GTW-004 | seam-mouth | Seam Mouth | UNI-002 → UNI-001 | SEALED |
| GTW-005 | monolith-door | Monolith Door | UNI-003 → UNI-005 | UNKNOWN |
| GTW-006 | null-gate | Null Gate | UNI-005 → UNI-004 | UNKNOWN |
| GTW-007 | ilios-corridor | Ilios Corridor | UNI-001 → UNI-001 | OPEN |

### Cosmic events
| ID | Slug | Event | Class | Date |
| --- | --- | --- | --- | --- |
| EVT-001 | border-shear-exceeds-model | Border Shear Exceeds Model | Containment breach | 2855 / Cycle 05 |
| EVT-002 | long-silence-packet-repeats | Long Silence Packet Repeats | Signal recurrence | 2856 / Cycle 03 |
| EVT-003 | collective-fleet-incursion | Unidentified Fleet Enters Restricted Territory | Territorial incursion | 2857 / Cycle 09 |
| EVT-004 | choir-hymn-count-changes | Choir Hymn Re-read Alters Count | Signal discrepancy | 2857 / Cycle 08 |
| EVT-005 | court-second-transcript | Court Releases Second Transcript | Diplomatic exchange | 2856 / Cycle 06 |
| EVT-006 | unregistered-sighting-05 | Unregistered Sighting 05 | Entity sighting | 2857 / Cycle 09 |
| EVT-007 | veyre-spindle-realigns | Veyre Spindle Realigns | Structural realignment | 2857 / Cycle 07 |

### Threat register
| ID | Slug | Threat | Severity |
| --- | --- | --- | --- |
| THR-001 | the-overlap | The Overlap | SEVERE |
| THR-002 | the-unregistered | The Unregistered | UNKNOWN |
| THR-003 | glass-fault-expansion | Glass Fault Expansion | SEVERE |
| THR-004 | sovereign-fleet | Sovereign Collective Fleet | HIGH |
| THR-005 | null-choir-cascade | Null Choir Signal Cascade | UNKNOWN |
| THR-006 | court-stasis-field | Court Stasis Field | MODERATE |
| THR-007 | rogue-gateway-instability | Rogue Gateway Instability | HIGH |

### Chronicles (pre-Agency history)
| ID | Slug | Year | Entry |
| --- | --- | --- | --- |
| CHR-01 | 2189-first-anomaly | 2189 | First recorded dimensional anomaly |
| CHR-02 | 2241-first-stable-gateway | 2241 | Discovery of the first stable gateway |
| CHR-03 | 2310-first-expedition | 2310 | First successful interdimensional expedition |
| CHR-04 | 2478-outer-council-contact | 2478 | Contact with the Outer Council |
| CHR-05 | 2712-expedition-09 | 2712 | Disappearance of Expedition 09 |
| CHR-06 | 2847-transmission | 2847 | The unidentified transmission |
| CHR-07 | 2850-overlap-seam | 2850 | The Overlap seam |
| CHR-08 | 2855-containment-directive | 2855 | Containment directive issued |
| CHR-09 | 2857-archive-opens | 2857 | The archive opens |

### Case files
| ID | Slug | Title | Evidence |
| --- | --- | --- | --- |
| CASE-OMEGA-001 | omega-001-the-predecessor | The Predecessor | 4 items, 2 gated by discovery |
| CASE-OMEGA-002 | omega-002-the-long-silence | The Long Silence | 4 items, 1 gated by discovery |
| CASE-OMEGA-003 | omega-003-the-unregistered | The Unregistered | 3 items, 2 gated by discovery |

### Storyline — The Ninth Line
| ID | Chapter | Choices |
| --- | --- | --- |
| ST-01 | The Signal Arrives | 4 |
| ST-02 | The Source | 2 |
| ST-03 | The Quarantine | 2 |
| ST-04 | The Reply | 2 |
| ST-05 | The Team | 2 |
| ST-06 | The Predecessor | 3 |
| ST-07 | Ending: The Archive Keeps | — |
| ST-08 | Ending: The Door Opens | — |
| ST-09 | Ending: The Silence Answers | — |

### Discoveries
| ID | Name | Unlock condition |
| --- | --- | --- |
| DSC-001 | The Missing Line | Visit `/archives/cycle-09-status` |
| DSC-002 | The Constant Ratio | Visit `/anomalies/cartesian-monolith` |
| DSC-003 | Read-Dependent Echo | Scan SR-003 |
| DSC-004 | Relay Ghost | Visit `/missions/the-long-silence` |
| DSC-005 | The Second Transcript | Visit `/transmissions/monolith-key` |
| DSC-006 | Expedition 09 | Visit `/chronicles/2712-expedition-09` |
| DSC-007 | The Unlisted File | Choose a branch in ST-02 |
| DSC-008 | The Transfer Ledger | Visit `/anomalies/the-unregistered` |
| DSC-009 | The Sealed Hypothesis | Read evidence EV-003C |
| DSC-010 | Not Ours to Publish | Read evidence EV-001A |

### Scanner regions
SR-001 Silence Rim (UNI-005) · SR-002 Glass Fault Edge (UNI-004) · SR-003 Hourglass Echo Field (UNI-002) · SR-004 Obsidian Centre (UNI-003) · SR-005 Void Frontier Deep (UNI-005) · SR-006 Baseline Border Seam (UNI-001)

### Language registers
| ID | Name | Species | Civilization | Notes |
| --- | --- | --- | --- | --- |
| LNG-001 | Veyric | Veyre | CIV-002 | Relation-based glyph order; human transliteration is a convenience |
| LNG-002 | Choir Script | Null Choir | CIV-005 | Derived from Hymn entry signatures; low confidence by design |

## The connected thread (must be reflected in cross-references)

1. **Homepage** introduces an unidentified transmission and a single impossible coordinate.
2. **TRX-001 / ANO-004** — the signal is catalogued as Carrier Zero; its last 0.3 seconds contain an unreadable burst and a repeating coordinate matching GAL-005.
3. **UNI-005 / GAL-005** — the Void Frontier is the only verified region matching that coordinate; it hosts the Null Choir.
4. **MIS-001 First Light** — the first expedition through ANO-001 reaches the Void Frontier and returns TRX-005.
5. **CIV-005 Null Choir** — their "hymn" is not a greeting: ARC-006 suggests it is a map of realities that have already collapsed.
6. **MIS-004 / TRX-004** — a second expedition is lost at ANO-002 in UNI-004; its final packet repeats the same coordinate, implying the fracture and the signal are connected.
7. **ANO-005 / ARC-008** — UNI-002 is bleeding into UNI-001; containment is failing; this is the agency's present crisis.
8. **MIS-006 / ARC-007 / ANO-007** — a classified team encounters "the Unregistered", an entity that appears in two unrelated missions' logs.
9. **ARC-010** — the current status summary deliberately omits one line. That omission is the hook for future updates.
10. **CHR-01 … CHR-05 / CASE-OMEGA-001** — the archive has a predecessor. A dimensional anomaly was recorded in 2189, a stable gateway in 2241, a crewed crossing in 2310, and Expedition 09 vanished in 2712. The Predecessor case argues the I.E.A. is not the first agency to use the doors.
11. **FAC-005 / CHR-04** — the Outer Council claims it contacted the I.E.A. in 2478. The I.E.A. did not exist in 2478, and no one has explained the discrepancy.
12. **GTW-001 … GTW-007 / map** — the gateway network is the physical spine of the archive. The Ilios Corridor (GTW-007) is the only route the agency fully understands; the Seam Mouth (GTW-004) is not fully closed; the Glass Passage (GTW-003) is failing.
13. **EVT-002 / EVT-004 / EVT-007** — the archive's records are changing after the fact: a lost packet repeats, a durable hymn gains an entry when re-read, and the Veyre spindle shifts by exactly the Echo's causal lag. The instruments are not passive.
14. **EVT-003 / FAC-002 / THR-004** — the Sovereign Collective is testing the border under the language of transit and offering a treaty the Directorate has not signed.
15. **CASE-OMEGA-002 / CASE-OMEGA-003 / DSC-004 / DSC-009** — the Long Silence packet repeats from a relay the expedition never reached, and the Unregistered case contains a sealed hypothesis that the entity is a function of the archive itself. Two mysteries, possibly one mechanism.
16. **ST-01 … ST-09** — "The Ninth Line" lets the visitor choose how the agency answers the signal. The three endings are interpretations, not revelations; none certifies the underlying mysteries.

## Storyline and discovery policy

- The story engine records a choice per chapter locally. A revisit resumes from recorded choices; the explorer can reset progress from `/explorer`.
- Endings must remain consistent with the archive: the agency never receives a clean, verifiable answer.
- Discoveries are clues, not answers. Each discovery's `clue` states what was noticed, not what it means.
- Case-file evidence unlocks through discoveries. A sealed item may be described as sealed elsewhere, but never quoted as confirmed.
- The scanner and decoder reveal authored content only. They must not imply a live feed, real signal interception or server-side analysis.

## Timeline

- **2189** — First recorded dimensional anomaly; narrator name redacted (CHR-01).
- **2241** — First stable gateway recorded; geometry matches the Architects' signature (CHR-02).
- **2310** — First successful crewed interdimensional expedition; predecessor protocol appears (CHR-03).
- **2478** — The Outer Council records first contact with an interdimensional agency — before the I.E.A. exists (CHR-04, FAC-005).
- **2712** — Expedition 09 disappears without trace (CHR-05).
- **2846** — ANO-001 wormhole detected at the rim of GAL-005.
- **2847** — TRX-001 detected; I.E.A. founded (ARC-001, ARC-002).
- **2849** — First contact with CIV-001; Lumen Treaty (ARC-003).
- **2851** — MIS-002 begins mapping ANO-002; ARC-004 filed.
- **2852** — MIS-004 lost; TRX-004 recovered; ARC-005 filed.
- **2853** — MIS-001 completes first crossing; TRX-005 received; ARC-006 filed.
- **2854** — ARC-007 partially declassified; MIS-006 authorised.
- **2855** — ANO-005 overlap escalates; ARC-008 containment directive issued; border shear exceeds model (EVT-001).
- **2856** — Repeated ANO-007 sightings; ARC-009 filed; Long Silence packet repeats (EVT-002); Court releases second transcript (EVT-005).
- **2857** — Cycle 09. Veyre spindles realign (EVT-007); Choir Hymn re-read alters count (EVT-004); Collective fleet crosses into restricted space (EVT-003); Sighting 05 near the Ilios Corridor (EVT-006). The archive is opened to new recruits (ARC-010, CHR-09).
