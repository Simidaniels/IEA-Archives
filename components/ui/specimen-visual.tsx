import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Original procedural schematics for records without photography. Every plate
 * is deterministic: the same ID always produces the same silhouette and hue,
 * while the category/class selects a distinct structural archetype. Nothing
 * here is traced from an existing franchise design.
 */

export type VisualKind = "species" | "city" | "vessel" | "station";

function hash(seed: string): number {
  let value = 0;
  for (const character of seed) value = (value * 31 + character.charCodeAt(0)) % 360;
  return value;
}

function noise(seed: string, salt: number): number {
  let value = salt * 2654435761;
  for (const character of seed) value = (value ^ character.charCodeAt(0)) * 16777619;
  return ((value >>> 0) % 1000) / 1000;
}

interface PlateProps {
  seed: string;
  label: string;
  children: ReactNode;
  className?: string;
}

function Plate({ seed, label, children, className }: PlateProps) {
  const hue = hash(seed);
  const tilt = noise(seed, 1) * 10 - 5;
  const tone = `hsl(${hue} 85% 70%)`;
  const fill = `hsla(${hue}, 80%, 62%, 0.10)`;
  const grid = `hsla(${hue}, 80%, 62%, 0.10)`;

  return (
    <div
      aria-hidden="true"
      className={cn("absolute inset-0 overflow-hidden", className)}
      style={{ background: `radial-gradient(ellipse 80% 70% at 50% 38%, hsl(${hue} 52% 18%), #05070f 74%)` }}
    >
      <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 size-full">
        <defs>
          <pattern id={`plate-grid-${seed}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke={grid} strokeWidth="0.6" />
          </pattern>
          <radialGradient id={`plate-glow-${seed}`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={tone} stopOpacity="0.18" />
            <stop offset="100%" stopColor={tone} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="240" fill={`url(#plate-grid-${seed})`} />
        <ellipse cx="160" cy="118" rx="128" ry="96" fill={`url(#plate-glow-${seed})`} />
        <circle cx="160" cy="118" r="92" fill="none" stroke={tone} strokeOpacity="0.18" strokeDasharray="2 7" />
        <circle cx="160" cy="118" r="74" fill="none" stroke={tone} strokeOpacity="0.10" />
        <g transform={`rotate(${tilt} 160 118)`} style={{ color: tone }} stroke={tone} fill={fill}>
          {children}
        </g>
      </svg>

      <span className="absolute right-3 bottom-2.5 font-display text-[0.44rem] tracking-[0.24em] text-cyan/60 uppercase">
        {label}
      </span>
      <span aria-hidden="true" className="absolute top-2.5 left-3 h-3 w-3 border-t border-l border-cyan/40" />
      <span aria-hidden="true" className="absolute top-2.5 right-3 h-3 w-3 border-t border-r border-cyan/40" />
      <span aria-hidden="true" className="absolute bottom-2.5 left-3 h-3 w-3 border-b border-l border-cyan/40" />
      <span aria-hidden="true" className="absolute bottom-2.5 right-3 h-3 w-3 border-b border-r border-cyan/40" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Species                                                             */
/* ------------------------------------------------------------------ */

function speciesFigure(category: string): ReactNode {
  switch (category) {
    case "CRYSTALLINE":
      return (
        <g strokeWidth="1.4">
          <path d="M160 44 L190 96 L178 178 L160 202 L142 178 L130 96 Z" />
          <path d="M160 44 L160 202 M130 96 L190 96 M142 178 L178 178 M148 70 L172 70" fill="none" />
          <path d="M112 104 L136 128 L128 170 L108 148 Z" />
          <path d="M208 104 L184 128 L192 170 L212 148 Z" />
          <circle cx="160" cy="84" r="3" fill="currentColor" fillOpacity="0.7" />
        </g>
      );
    case "ARMOURED":
      return (
        <g strokeWidth="1.5">
          <path d="M84 142 Q118 106 160 112 Q202 106 236 142 Q218 174 160 178 Q102 174 84 142 Z" />
          <path d="M114 174 L100 202 M144 178 L140 208 M176 178 L180 208 M206 174 L220 202" fill="none" />
          <path d="M128 126 L146 140 L128 154 M192 126 L174 140 L192 154" fill="none" />
          <circle cx="160" cy="124" r="4.5" fill="currentColor" fillOpacity="0.55" />
          <path d="M140 152 L160 162 L180 152" fill="none" />
        </g>
      );
    case "AQUATIC":
      return (
        <g strokeWidth="1.4">
          <path d="M160 70 Q202 100 202 150 Q202 190 160 200 Q118 190 118 150 Q118 100 160 70 Z" />
          <path d="M118 150 Q94 130 78 138 M118 160 Q98 172 84 166 M202 150 Q226 130 242 138 M202 160 Q222 172 236 166" fill="none" />
          <path d="M146 196 Q144 218 134 228 M160 200 Q160 222 160 232 M174 196 Q176 218 186 228" fill="none" />
          <circle cx="150" cy="116" r="3" fill="currentColor" fillOpacity="0.6" />
          <circle cx="170" cy="116" r="3" fill="currentColor" fillOpacity="0.6" />
        </g>
      );
    case "ENERGY-BASED":
      return (
        <g strokeWidth="1.3" fill="none">
          <circle cx="160" cy="120" r="22" fill="currentColor" fillOpacity="0.18" />
          <circle cx="160" cy="120" r="40" strokeDasharray="3 6" />
          <circle cx="160" cy="120" r="62" strokeDasharray="1 8" />
          <circle cx="160" cy="120" r="86" strokeOpacity="0.5" />
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index * Math.PI) / 6;
            const x = 160 + Math.cos(angle) * 86;
            const y = 120 + Math.sin(angle) * 86;
            return <line key={index} x1="160" y1="120" x2={x} y2={y} strokeOpacity="0.25" />;
          })}
          <path d="M160 98 L176 120 L160 142 L144 120 Z" fill="currentColor" fillOpacity="0.4" />
        </g>
      );
    case "INSECTOID":
      return (
        <g strokeWidth="1.4">
          <ellipse cx="160" cy="150" rx="28" ry="46" />
          <circle cx="160" cy="94" r="17" />
          <path d="M148 80 Q132 56 118 48 M172 80 Q188 56 202 48" fill="none" />
          <path d="M186 138 Q230 112 246 128 Q224 160 190 164 M134 138 Q90 112 74 128 Q96 160 130 164" fill="none" strokeOpacity="0.7" />
          <path d="M144 188 L132 214 M176 188 L188 214" fill="none" />
          <circle cx="154" cy="90" r="2.5" fill="currentColor" fillOpacity="0.7" />
          <circle cx="166" cy="90" r="2.5" fill="currentColor" fillOpacity="0.7" />
        </g>
      );
    case "BOTANICAL":
      return (
        <g strokeWidth="1.4" fill="none">
          <path d="M160 210 Q152 160 160 96 Q166 160 160 210" />
          <path d="M160 158 Q124 140 108 108 Q142 112 160 146 M160 138 Q196 118 212 86 Q178 94 160 128" />
          <path d="M160 178 Q136 172 122 154 Q148 152 160 170 M160 172 Q184 166 198 148 Q172 146 160 164" />
          <circle cx="160" cy="80" r="16" fill="currentColor" fillOpacity="0.16" />
          <path d="M160 64 L160 96 M144 80 L176 80" strokeOpacity="0.6" />
        </g>
      );
    case "MULTIDIMENSIONAL":
      return (
        <g strokeWidth="1.3" fill="none">
          <rect x="118" y="78" width="84" height="84" />
          <rect x="130" y="90" width="84" height="84" transform="rotate(18 160 120)" strokeOpacity="0.8" />
          <rect x="140" y="100" width="64" height="64" transform="rotate(-24 160 120)" strokeOpacity="0.55" strokeDasharray="4 4" />
          <path d="M118 78 L140 100 M202 78 L204 100 M118 162 L140 164 M202 162 L204 164" strokeOpacity="0.5" />
          <circle cx="160" cy="120" r="8" fill="currentColor" fillOpacity="0.32" />
        </g>
      );
    case "SYNTHETIC":
      return (
        <g strokeWidth="1.5">
          <rect x="130" y="66" width="60" height="50" rx="8" />
          <path d="M118 130 L160 116 L202 130 L202 168 L178 186 L142 186 L118 168 Z" />
          <path d="M140 112 L180 112 M144 90 L176 90" fill="none" />
          <circle cx="146" cy="90" r="3" fill="currentColor" fillOpacity="0.6" />
          <circle cx="174" cy="90" r="3" fill="currentColor" fillOpacity="0.6" />
          <path d="M148 152 L172 152 M160 140 L160 166" fill="none" strokeOpacity="0.6" />
        </g>
      );
    case "AVIAN":
      return (
        <g strokeWidth="1.4">
          <path d="M160 92 Q178 104 176 140 Q174 172 160 190 Q146 172 144 140 Q142 104 160 92 Z" />
          <path d="M144 120 Q104 102 72 122 Q112 140 144 148 M176 120 Q216 102 248 122 Q208 140 176 148" />
          <path d="M154 186 Q152 208 142 224 M166 186 Q168 208 178 224" fill="none" />
          <path d="M160 92 Q158 72 166 60" fill="none" />
          <circle cx="160" cy="104" r="3" fill="currentColor" fillOpacity="0.7" />
        </g>
      );
    case "AMORPHOUS":
      return (
        <g strokeWidth="1.5" fill="none">
          <path d="M112 150 Q96 118 128 102 Q146 78 174 88 Q212 82 220 116 Q236 146 210 170 Q200 198 168 190 Q136 202 120 178 Q100 170 112 150 Z" />
          <path d="M128 138 Q144 126 162 136 Q182 124 196 140" strokeOpacity="0.6" />
          <path d="M120 178 Q110 206 128 220 M150 192 Q150 214 140 228 M190 178 Q206 198 196 218" strokeOpacity="0.7" />
          <circle cx="144" cy="118" r="3" fill="currentColor" fillOpacity="0.6" />
          <circle cx="178" cy="114" r="3" fill="currentColor" fillOpacity="0.6" />
        </g>
      );
    case "HUMANOID":
      return (
        <g strokeWidth="1.4">
          <circle cx="160" cy="72" r="20" />
          <path d="M142 102 L178 102 L188 164 L172 206 L148 206 L132 164 Z" />
          <path d="M134 116 L104 158 M186 116 L216 158" fill="none" />
          <path d="M150 206 L146 228 M170 206 L174 228" fill="none" />
          <path d="M150 122 L170 122 M160 122 L160 150" fill="none" strokeOpacity="0.5" />
        </g>
      );
    default:
      return (
        <g strokeWidth="1.3" fill="none">
          <circle cx="160" cy="120" r="54" strokeDasharray="2 6" />
          <circle cx="160" cy="120" r="34" strokeOpacity="0.6" />
          <path d="M126 138 Q138 108 160 108 Q182 108 192 132 Q198 156 176 160 Q156 164 152 146 Q150 132 166 128" />
          {Array.from({ length: 9 }, (_, index) => {
            const angle = (index * 2.399) % (Math.PI * 2);
            const radius = 58 + index * 2;
            return (
              <circle
                key={index}
                cx={160 + Math.cos(angle) * radius}
                cy={120 + Math.sin(angle) * radius}
                r="1.3"
                fill="currentColor"
                fillOpacity="0.5"
              />
            );
          })}
        </g>
      );
  }
}

export function SpeciesPlate({ seed, category, className }: { seed: string; category: string; className?: string }) {
  return (
    <Plate seed={seed} label={`SPECIMEN ${category}`} className={className}>
      {speciesFigure(category)}
    </Plate>
  );
}

/* ------------------------------------------------------------------ */
/* Cities                                                              */
/* ------------------------------------------------------------------ */

function cityFigure(locationType: string): ReactNode {
  const type = locationType.toUpperCase();
  if (type.includes("CRYSTAL") || type.includes("VERTICAL")) {
    return (
      <g strokeWidth="1.4">
        <path d="M120 200 L132 84 L146 200 Z M158 200 L170 54 L182 200 Z M194 200 L204 96 L216 200 Z" />
        <path d="M100 200 L108 140 L118 200 Z M220 200 L228 128 L238 200 Z" fillOpacity="0.6" />
        <path d="M136 126 L142 126 M164 104 L176 104 M198 138 L210 138" strokeOpacity="0.7" />
        <path d="M86 204 L246 204" fill="none" strokeOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("RING") || type.includes("PHOTONIC")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <ellipse cx="160" cy="132" rx="92" ry="34" />
        <ellipse cx="160" cy="132" rx="66" ry="24" strokeOpacity="0.75" />
        <ellipse cx="160" cy="132" rx="38" ry="14" strokeOpacity="0.55" />
        <path d="M160 104 L160 160 M118 118 L118 148 M202 118 L202 148" />
        <circle cx="160" cy="132" r="6" fill="currentColor" fillOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("SUBTERRANEAN")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <path d="M74 104 Q160 58 246 104" strokeOpacity="0.5" />
        <path d="M90 150 Q160 104 230 150" />
        <path d="M104 190 Q160 148 216 190" strokeOpacity="0.75" />
        <path d="M126 96 L126 128 M160 78 L160 118 M194 96 L194 128" />
        <circle cx="160" cy="150" r="5" fill="currentColor" fillOpacity="0.5" />
        <path d="M74 208 L246 208" strokeOpacity="0.4" />
      </g>
    );
  }
  if (type.includes("FORTIFIED") || type.includes("OBSIDIAN")) {
    return (
      <g strokeWidth="1.5">
        <path d="M108 200 L108 110 L128 96 L128 120 L144 120 L144 86 L160 72 L176 86 L176 120 L192 120 L192 96 L212 110 L212 200 Z" />
        <path d="M148 200 L148 158 Q160 146 172 158 L172 200" fill="none" />
        <path d="M120 132 L136 132 M184 132 L204 132" strokeOpacity="0.6" />
        <path d="M92 204 L228 204" fill="none" strokeOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("FLOATING")) {
    return (
      <g strokeWidth="1.4">
        <path d="M104 112 L128 92 L152 112 L152 142 L128 158 L104 142 Z" />
        <path d="M168 86 L192 66 L216 86 L216 116 L192 132 L168 116 Z" fillOpacity="0.7" />
        <path d="M136 168 L156 152 L176 168 L176 190 L156 204 L136 190 Z" fillOpacity="0.5" />
        <path d="M96 178 Q128 196 168 184 Q204 174 232 188" fill="none" strokeOpacity="0.4" strokeDasharray="3 5" />
      </g>
    );
  }
  if (type.includes("HIVE") || type.includes("BROOD")) {
    return (
      <g strokeWidth="1.4">
        <path d="M110 200 Q96 160 124 132 Q120 96 160 92 Q200 96 196 132 Q224 160 210 200 Z" />
        <path d="M132 200 Q126 168 146 152 Q152 132 160 132 Q168 132 174 152 Q194 168 188 200" fill="none" />
        <circle cx="160" cy="132" r="6" fill="currentColor" fillOpacity="0.45" />
        <path d="M104 140 Q84 130 78 112 M216 140 Q236 130 242 112" fill="none" strokeOpacity="0.6" />
      </g>
    );
  }
  if (type.includes("AQUATIC") || type.includes("RESONANCE")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <path d="M86 158 Q160 120 234 158" />
        <path d="M86 176 Q160 138 234 176" strokeOpacity="0.6" />
        <path d="M118 154 Q118 118 148 112 Q160 96 172 112 Q202 118 202 154" />
        <path d="M132 154 L132 132 M160 118 L160 140 M188 154 L188 132" />
        <circle cx="160" cy="150" r="5" fill="currentColor" fillOpacity="0.5" />
        <path d="M74 106 Q110 92 146 104 M174 104 Q210 92 246 106" strokeOpacity="0.4" strokeDasharray="3 6" />
      </g>
    );
  }
  if (type.includes("PLASMA") || type.includes("SPIRE")) {
    return (
      <g strokeWidth="1.4">
        <path d="M146 200 L146 96 L160 52 L174 96 L174 200 Z" />
        <path d="M120 200 L120 132 L130 116 L140 132 L140 200 Z" fillOpacity="0.6" />
        <path d="M180 200 L180 132 L190 116 L200 132 L200 200 Z" fillOpacity="0.6" />
        <path d="M160 52 Q142 80 160 108 Q178 80 160 52" fill="none" strokeOpacity="0.8" />
        <path d="M104 204 L216 204" fill="none" strokeOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("CHORUS")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <path d="M160 200 L160 156" />
        <circle cx="160" cy="132" r="24" />
        <circle cx="124" cy="168" r="15" strokeOpacity="0.75" />
        <circle cx="196" cy="168" r="15" strokeOpacity="0.75" />
        <path d="M160 156 L124 168 M160 156 L196 168" strokeOpacity="0.5" />
        <path d="M108 204 L212 204" strokeOpacity="0.4" />
      </g>
    );
  }
  if (type.includes("MARKET") || type.includes("NETWORK")) {
    return (
      <g strokeWidth="1.3" fill="none">
        <path d="M100 150 L142 106 L184 132 L222 92 M142 106 L150 172 L196 196 L222 92 M150 172 L100 150" strokeOpacity="0.65" />
        {[
          [100, 150],
          [142, 106],
          [184, 132],
          [222, 92],
          [150, 172],
          [196, 196],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="currentColor" fillOpacity="0.35" />
        ))}
      </g>
    );
  }
  return (
    <g strokeWidth="1.4">
      <path d="M112 200 L112 132 L132 100 L152 132 L152 200 Z" />
      <path d="M158 200 L158 116 L184 78 L210 116 L210 200 Z" fillOpacity="0.6" />
      <path d="M92 204 L228 204" fill="none" strokeOpacity="0.5" />
      <path d="M128 144 L136 144 M174 132 L194 132 M174 156 L194 156" strokeOpacity="0.6" />
    </g>
  );
}

export function CityPlate({ seed, locationType, className }: { seed: string; locationType: string; className?: string }) {
  return (
    <Plate seed={seed} label={locationType} className={className}>
      {cityFigure(locationType)}
    </Plate>
  );
}

/* ------------------------------------------------------------------ */
/* Fleet                                                               */
/* ------------------------------------------------------------------ */

function vesselFigure(shipClass: string): ReactNode {
  const type = shipClass.toUpperCase();
  if (type.includes("EXPLORATION")) {
    return (
      <g strokeWidth="1.4">
        <path d="M160 46 L188 120 L180 190 L160 208 L140 190 L132 120 Z" />
        <path d="M160 70 L160 190 M132 120 L188 120" fill="none" strokeOpacity="0.6" />
        <ellipse cx="160" cy="96" rx="18" ry="9" fill="none" strokeOpacity="0.8" />
        <path d="M132 156 L100 184 M188 156 L220 184" fill="none" strokeOpacity="0.65" />
        <circle cx="160" cy="200" r="4" fill="currentColor" fillOpacity="0.6" />
      </g>
    );
  }
  if (type.includes("SCIENTIFIC") || type.includes("RESEARCH")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <ellipse cx="160" cy="120" rx="70" ry="46" />
        <ellipse cx="160" cy="120" rx="44" ry="28" strokeOpacity="0.65" />
        <path d="M124 154 L108 198 M196 154 L212 198 M160 166 L160 210" />
        <circle cx="160" cy="120" r="10" fill="currentColor" fillOpacity="0.3" />
        <path d="M90 120 L110 120 M210 120 L230 120" strokeOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("MILITARY")) {
    return (
      <g strokeWidth="1.4">
        <path d="M160 40 L190 92 L182 150 L160 172 L138 150 L130 92 Z" />
        <path d="M106 150 L138 132 L138 174 Z M214 150 L182 132 L182 174 Z" fillOpacity="0.7" />
        <path d="M160 92 L160 154 M146 124 L174 124" fill="none" strokeOpacity="0.6" />
        <path d="M152 172 L160 210 L168 172" fill="none" />
      </g>
    );
  }
  if (type.includes("SURVEY")) {
    return (
      <g strokeWidth="1.4">
        <path d="M132 70 L188 70 L200 150 L160 198 L120 150 Z" />
        <path d="M108 96 L132 108 L132 140 L104 152 Z M212 96 L188 108 L188 140 L216 152 Z" fillOpacity="0.7" />
        <path d="M160 88 L160 172 M136 122 L184 122" fill="none" strokeOpacity="0.55" />
      </g>
    );
  }
  if (type.includes("CARRIER")) {
    return (
      <g strokeWidth="1.4">
        <path d="M70 104 L250 104 L238 162 L82 162 Z" />
        <path d="M96 104 L104 74 L126 74 L126 104 M194 104 L194 74 L216 74 L224 104" fillOpacity="0.6" />
        <path d="M84 132 L236 132 M104 162 L96 196 M216 162 L224 196" fill="none" strokeOpacity="0.6" />
        <circle cx="112" cy="118" r="4" fill="currentColor" fillOpacity="0.5" />
        <circle cx="208" cy="118" r="4" fill="currentColor" fillOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("DIPLOMATIC")) {
    return (
      <g strokeWidth="1.4">
        <path d="M160 56 Q184 90 182 140 Q180 180 160 202 Q140 180 138 140 Q136 90 160 56 Z" />
        <path d="M160 78 Q172 112 170 142" fill="none" strokeOpacity="0.6" />
        <path d="M138 150 Q112 146 96 160 Q120 174 138 168 M182 150 Q208 146 224 160 Q200 174 182 168" fillOpacity="0.55" />
        <circle cx="160" cy="118" r="11" fill="none" strokeOpacity="0.7" />
      </g>
    );
  }
  if (type.includes("MEDICAL")) {
    return (
      <g strokeWidth="1.4">
        <ellipse cx="160" cy="124" rx="62" ry="48" />
        <path d="M160 96 L160 152 M134 124 L186 124" fill="none" strokeWidth="2.2" />
        <path d="M122 164 L112 202 M198 164 L208 202" fill="none" strokeOpacity="0.6" />
        <path d="M98 124 L114 124 M206 124 L222 124" strokeOpacity="0.5" />
      </g>
    );
  }
  if (type.includes("RECONNAISSANCE")) {
    return (
      <g strokeWidth="1.4">
        <path d="M160 44 L176 108 L200 168 L160 192 L120 168 L144 108 Z" />
        <path d="M160 70 L160 170 M144 130 L176 130" fill="none" strokeOpacity="0.55" />
        <path d="M120 168 L88 190 M200 168 L232 190" fill="none" strokeOpacity="0.7" />
      </g>
    );
  }
  return (
    <g strokeWidth="1.4">
      <path d="M160 52 L186 120 L176 186 L160 204 L144 186 L134 120 Z" />
      <path d="M160 76 L160 188" fill="none" strokeOpacity="0.5" />
      <path d="M134 148 L110 176 M186 148 L210 176" fill="none" strokeOpacity="0.6" />
    </g>
  );
}

export function FleetSchematic({ seed, shipClass, className }: { seed: string; shipClass: string; className?: string }) {
  return (
    <Plate seed={seed} label={`FLEET SCHEMATIC ${shipClass}`} className={className}>
      {vesselFigure(shipClass)}
    </Plate>
  );
}

/* ------------------------------------------------------------------ */
/* Stations                                                            */
/* ------------------------------------------------------------------ */

function stationFigure(stationClass: string): ReactNode {
  const type = stationClass.toUpperCase();
  if (type.includes("TRADE") || type.includes("DIPLOMATIC")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <circle cx="160" cy="120" r="34" />
        <ellipse cx="160" cy="120" rx="86" ry="30" />
        <path d="M126 120 L74 120 M194 120 L246 120" strokeOpacity="0.7" />
        <circle cx="74" cy="120" r="7" fill="currentColor" fillOpacity="0.35" />
        <circle cx="246" cy="120" r="7" fill="currentColor" fillOpacity="0.35" />
        <path d="M160 86 L160 64 M160 154 L160 176" strokeOpacity="0.6" />
      </g>
    );
  }
  if (type.includes("RESEARCH")) {
    return (
      <g strokeWidth="1.3" fill="none">
        {[
          [160, 104],
          [136, 132],
          [184, 132],
          [148, 164],
          [176, 164],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="16" />
        ))}
        <path d="M160 120 L136 132 M160 120 L184 132 M136 132 L148 164 M184 132 L176 164 M148 164 L176 164" strokeOpacity="0.55" />
      </g>
    );
  }
  if (type.includes("BASTION") || type.includes("MILITARY")) {
    return (
      <g strokeWidth="1.5">
        <path d="M112 80 L208 80 L224 120 L208 160 L112 160 L96 120 Z" />
        <path d="M128 80 L128 56 L192 56 L192 80 M128 160 L128 184 L192 184 L192 160" fillOpacity="0.6" />
        <path d="M144 120 L176 120 M160 104 L160 136" fill="none" strokeOpacity="0.6" />
      </g>
    );
  }
  if (type.includes("SHIPYARD")) {
    return (
      <g strokeWidth="1.4" fill="none">
        <path d="M96 88 L224 88 M96 152 L224 152" />
        <path d="M110 88 L110 152 M146 88 L146 152 M174 88 L174 152 M210 88 L210 152" strokeOpacity="0.6" />
        <path d="M160 88 L160 58 L198 58 M160 152 L160 182 L122 182" />
        <rect x="150" y="104" width="20" height="32" fill="currentColor" fillOpacity="0.18" />
      </g>
    );
  }
  if (type.includes("SIGNALS")) {
    return (
      <g strokeWidth="1.3" fill="none">
        <path d="M160 176 L160 132" />
        <ellipse cx="160" cy="112" rx="48" ry="20" transform="rotate(-18 160 112)" />
        <path d="M132 100 L120 84 M118 122 L100 118 M188 124 L206 128" strokeOpacity="0.7" />
        <circle cx="160" cy="132" r="6" fill="currentColor" fillOpacity="0.45" />
        <path d="M124 176 L196 176" />
      </g>
    );
  }
  return (
    <g strokeWidth="1.4" fill="none">
      <ellipse cx="160" cy="120" rx="72" ry="26" />
      <rect x="138" y="88" width="44" height="64" rx="10" />
      <path d="M88 120 L118 120 M202 120 L232 120" strokeOpacity="0.6" />
      <circle cx="160" cy="120" r="10" fill="currentColor" fillOpacity="0.3" />
      <path d="M148 152 L142 178 M172 152 L178 178" strokeOpacity="0.5" />
    </g>
  );
}

export function StationPlate({ seed, stationClass, className }: { seed: string; stationClass: string; className?: string }) {
  return (
    <Plate seed={seed} label={`STATION ${stationClass}`} className={className}>
      {stationFigure(stationClass)}
    </Plate>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery strip                                                       */
/* ------------------------------------------------------------------ */

export interface GalleryItem {
  id: string;
  name: string;
  kind: VisualKind;
  subtype: string;
}

function GalleryPlate({ item }: { item: GalleryItem }) {
  if (item.kind === "species") return <SpeciesPlate seed={item.id} category={item.subtype} />;
  if (item.kind === "city") return <CityPlate seed={item.id} locationType={item.subtype} />;
  if (item.kind === "vessel") return <FleetSchematic seed={item.id} shipClass={item.subtype} />;
  return <StationPlate seed={item.id} stationClass={item.subtype} />;
}

/** A visual index of procedural plates, used at the top of new collections. */
export function VisualGallery({ items, label }: { items: GalleryItem[]; label: string }) {
  return (
    <figure className="border border-line bg-abyss/50">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <span className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">{label}</span>
        <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
          Procedural plates · {items.length} records
        </span>
      </figcaption>
      <ul className="grid grid-cols-3 gap-px bg-line sm:grid-cols-4 lg:grid-cols-6">
        {items.map((item) => (
          <li key={item.id} className="relative aspect-square bg-void/80">
            <GalleryPlate item={item} />
            <span className="absolute inset-x-2 bottom-2 truncate font-display text-[0.48rem] tracking-[0.14em] uppercase text-ink/80">
              {item.name}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
