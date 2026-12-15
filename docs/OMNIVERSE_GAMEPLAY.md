# Omniverse Gameplay

## Flagship Experience

**THE UNWRITTEN** is the playable flagship foundation.

Premise: the damaged I.E.A. vessel THE WAYFARER (IEA-EXPLORER-01) has crossed into the Omniverse. The player stabilises critical systems, investigates impossible records, and exits to an unknown surface.

## Playable Loop (Current)

1. Start expedition and create local explorer identity.
2. Spawn inside THE WAYFARER corridor in permanent third-person view.
3. Inspect damaged systems and interact with physical objects.
4. Restore power, seal oxygen leak, inspect navigation, analyze signal.
5. Airlock unlocks after key actions.
6. Exit to the Unwritten surface.
7. Explore monolith/artifact/anomalous object.
8. Return to Wayfarer; environment state persists and can change.

## Dimensional Breach / Survival Systems (Playable Foundation)

Ship systems tracked in real state:

- Oxygen
- Power
- Engine integrity
- Navigation
- Hull integrity
- Crew condition (stored)
- Dimensional stability

Consequences:

- Oxygen drains over time until leak is sealed.
- Power drains until rerouted.
- Low power accelerates oxygen pressure.
- Dimensional stability drifts before navigation inspection.
- Airlock remains locked until required systems/actions are completed.

Physical interactions:

- Power core reroute (engineering)
- Engine coupling repair (engineering)
- Oxygen leak seal (corridor)
- Navigation console inspection (cockpit)
- Comms/signal analysis terminal (corridor)

## The Unwritten Environment (Playable Foundation)

- Walkable 3D interior (corridor, cockpit, engineering, airlock)
- Walkable 3D exterior surface terrain
- Original constructed Wayfarer exterior
- Monolith structure and unknown artifact
- Return path back into Wayfarer

## Environment Memory (Implemented Foundation)

Persistent world state records visits, interactions, object states, and environmental changes.

Implemented examples:

- Artifact can be collected; collected state persists.
- Monolith scan state persists.
- Returning from surface to ship marks world change.
- A hidden passage behind monolith appears after returning (environment changed / unexplained change recorded).
- A maintenance panel "opened on its own" change is recorded when airlock unlock conditions are met.

## Unknown Signal (Playable Foundation)

Signals panel (`M`) includes waveform visualization, fragment counts, notes, and manual reconstruction.

Current signals:

- WAYFARER DISTRESS ECHO
- UNIDENTIFIED VOCAL FRAGMENT
- COORDINATE DRIFT SIGNAL

Manual "Reconstruct" action advances fragments and can decode/mark contradictory outcomes.

## The Presence (Playable Foundation)

Evidence panel (`I`) contains recovered logs/coordinates/message records.

Features:

- Evidence list/detail view
- Contradictory evidence flag
- Linked evidence references
- Player interpretation field (saved)
- Includes the message: `YOU HAVE ALREADY BEEN HERE.`

This is an investigation foundation, not a full cinematic investigation campaign.

## The Expedition (Playable Foundation)

Expeditions panel (`X`) supports planning and resolving expeditions.

Features:

- Plan expedition (local record)
- Deploy/resolve with stateful outcomes (returned / contradictory / missing)
- Outcomes are stored in persistent exploration record

This is a systems foundation; not a full strategy simulation.

## The Observer (Playable Foundation)

An observation-dependent object exists on the Unwritten surface:

- A glowing stone structure is visible when not directly observed.
- Looking directly at it causes it to disappear/disable.
- First trigger records an unresolved discovery.

This is a small but real observation-based mechanic foundation.

## Connected Record

All systems write into one shared Omniverse save:

- Explorer identity
- Discoveries
- Signals
- Evidence
- Expeditions
- Decisions
- World changes
- Objectives/flags

## Controls (Permanent Third-Person)

THE UNWRITTEN uses a permanent third-person perspective. The explorer remains visible throughout gameplay.

- `W/A/S/D` or arrow keys: move (camera-relative)
- `Mouse`: orbit third-person camera
- `Shift`: run
- `E`: interact
- `M`: signals panel
- `I`: evidence panel
- `X`: expeditions panel
- `Tab`: objectives panel
- `Esc`: pause/menu

First-person mode is intentionally disabled.

## Known Gameplay Limitations

- No full combat/AI enemies.
- Character animation switching is basic (idle/walk/run clip switching; no blend tree/IK).
- Ship interior/exterior are original constructed geometry, not imported photoreal spacecraft assets.
- Surface is a compact playable test environment, not a large open world.
- Expedition outcomes are simplified probabilistic records.
- Observer mechanic is foundational (one puzzle mechanic), not a full puzzle campaign.
- Audio is minimal/architectural (no licensed ambient soundscape bundle added yet).
- Full 3D browser gameplay interaction has not been manually verified in this environment (see validation report).
