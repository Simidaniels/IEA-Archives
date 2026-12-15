# Design System

## Direction

A futuristic interdimensional research organisation: deep black and navy fields, electric cyan, cosmic violet and restrained magenta. Interfaces are built from thin lines, precise typography and selective glass, not from stacking glassmorphism cards. Imagery is astronomical and atmospheric; effects are layered behind content rather than on top of it.

## Tokens

Defined in `app/globals.css` under `@theme inline` (Tailwind 4):

| Token | Value | Use |
| --- | --- | --- |
| `--color-void` | `#02030a` | Page background |
| `--color-abyss` | `#05070f` | Section and card surfaces |
| `--color-navy` | `#0a1022` | Panels |
| `--color-panel` | `#0d1428` | Raised surfaces |
| `--color-ink` | `#e9edf9` | Primary text |
| `--color-muted` | `#9aa6c0` | Secondary text |
| `--color-dim` | `#66718c` | Metadata, labels |
| `--color-cyan` | `#4de8ff` | Primary accent, interactive states |
| `--color-cyan-deep` | `#22b8d4` | Accent depth |
| `--color-violet` | `#8b5cf6` | Secondary accent |
| `--color-magenta` | `#e14fd0` | Alerts, featured signal |
| `--color-line` | `rgba(77,232,255,.16)` | Hairlines and borders |
| `--color-line-strong` | `rgba(77,232,255,.38)` | Emphasis borders |

The `--gutter` (`clamp(1.25rem, 4vw, 4rem)`) controls page padding.

## Typography

- **Display:** Orbitron (`next/font/google`, mapped to `--font-display`) for headings, labels, IDs and interface chrome.
- **Body:** Space Grotesk (`--font-body`) for prose and controls.
- Helpers: `.eyebrow` (0.7rem, uppercase, 0.32em tracking, cyan), `.headline` (balanced wrapping, tight leading), `.text-gradient`, `.glow-cyan`, `.glow-violet`.
- Scale: fluid `clamp()` for hero and section headings; 0.5–0.65rem for archive metadata.

## Layout

- Max content width `1440px`, gutters via `var(--gutter)`.
- Fixed header (4rem mobile / 4.5rem desktop) with offset main content.
- Generous section rhythm (`py-20` to `py-28`).
- Responsive grids: 1 column base, 2 at `sm`, 3 at `xl` for archive cards; two-column editorial layouts at `lg`.

## Surfaces and chrome

- `.glass-panel` — translucent gradient panel with blur, used sparingly.
- `.hud-corners` — corner brackets drawn with pseudo-elements.
- `.clip-corner` — clipped polygon corner for angular panels.
- `.scanlines`, `.hairline` for texture and dividers.
- `.cosmic-background` + `.cosmic-grid` — fixed atmospheric gradient and masked grid behind the whole app.

## Badges

`ClearanceBadge` (OPEN, RESTRICTED, CLASSIFIED, TOP SECRET, EYES ONLY) uses per-level colour. `ThreatBadge`, `StatusPill` and `DataChip` share the same uppercase micro-type.

## Motion

- Page transition: 0.35s fade-through on route change.
- Scroll reveal: 0.7s ease-out with optional stagger.
- Ambient: `pulse-soft`, `drift`, `spin-slow`.
- Reduced motion: `MotionConfig reducedMotion="user"` disables transform animation, and the CSS media query collapses durations. The star field renders a single static frame.
- The rendered markup never branches on reduced-motion preferences, which keeps hydration deterministic.

## Imagery

- Local NASA-sourced astronomical images, each used purposefully (see [ASSET_CREDITS.md](ASSET_CREDITS.md)).
- Fictional places combine imagery with CSS/Three.js effects rather than inventing fake photographs.
- Records without an honest image use `RecordVisual`: a deterministic holographic identity plate generated from the record ID (initials, ID, hue from an ID hash). It is labelled as procedural, never presented as a photograph.
- Cards dim imagery by default and brighten on hover; detail headers layer a bottom gradient for legibility.

## Accessibility

- Minimum body size 12px for metadata and 14px for prose; colour pairings chosen for contrast on dark backgrounds.
- Visible 2px cyan `:focus-visible` outline with offset.
- Skip link appears at the top on first Tab.
- The mobile navigation is a modal dialog with `aria-expanded`, `aria-controls`, Escape to close, focus moved to the close control and body scroll locked.
- Decorative canvases and icons are `aria-hidden`; the Explore control has an explicit label.
- Filters use `aria-pressed`; result counts use `aria-live="polite"`.
- Instrument tabs and selectable lists use real buttons with `aria-pressed`; progress bars are decorative, while the percentage is text.
- Discovery notifications render in a persistent `aria-live="polite"` region and are individually dismissible.
- The mobile mission board and multiverse list keep all records reachable without hover, drag or zoom.

## Instrument patterns

The interactive systems share a small vocabulary so they read as one agency's hardware:

- **Workstation frame:** a bordered header with a status label, a `lg:grid-cols-[list_minmax(0,1fr)]` queue on the left and an instrument panel on the right; single column on mobile.
- **Queue/register list:** `divide-y divide-line` buttons with `aria-pressed`, cyan tint for the selected item and micro-type IDs above display names.
- **Readout grid:** `grid gap-px border border-line bg-line` with `bg-abyss/80 p-4` cells for label/value pairs.
- **Progress and telemetry:** thin `h-1` bars, `font-mono` raw data, animated cursors and explicit percentages. Progress is presentation only, never a fake network request.
- **Glyph and node grids:** generous hit areas (minimum 2.5rem), visible hover border, selected state via `aria-pressed`.
- **Observation deck:** a 16:10 visual field with overlaid telemetry, corner brackets and a catalogue list; on mobile the list becomes the primary navigation.
- **Mission control:** a five-column operations row on desktop, a stacked card list on mobile, status dots keyed by status, and a legend footer.
- **Fictional framing:** every instrument states in micro-copy that data is local and authored. No progress bar implies a live backend.

## Component inventory

Layout: `SiteHeader`, `SiteFooter`, `AgencyMark`.
UI: `RecordCard`, `ExploreGrid`, `RecordDetail`, `RelatedRecords`, `Breadcrumbs`, `RecordVisual`, `ContinuumMap`, `HeroPortal`, `PortalScene`, `StarField`, `SignalWaveform`, `Redaction`, `Reveal`, `PageTransition`, `MotionProvider`, `SectionHeading`, `PageHeader`, badges.
Sections: `CollectionView`.
Systems: `MultiverseMap`, `TravelPortal`, `CaseFileView`, `StoryEngine`, `RealityScanner`, `SignalDecoder`, `TranslatorConsole`, `ObservatoryDeck`, `MissionControl`, `ExplorerProvider`, `ExplorerProfile`.
