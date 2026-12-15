import Image from "next/image";
import { cn } from "@/lib/utils";
import { CityPlate, FleetSchematic, SpeciesPlate, StationPlate, type VisualKind } from "./specimen-visual";

interface RecordVisualProps {
  id: string;
  name: string;
  image?: string;
  imageAlt?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  /** Larger type for dossier headers. */
  variant?: "card" | "hero";
  /** Selects a procedural schematic when no photograph exists. */
  kind?: VisualKind;
  /** Category / location type / ship class / station class. */
  subtype?: string;
}

function hueFromId(id: string): number {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) % 360;
  return hash;
}

/**
 * Record imagery with a procedural fallback. Records without a photograph get
 * a deterministic holographic identity plate instead of a broken image.
 */
export function RecordVisual({
  id,
  name,
  image,
  imageAlt,
  priority,
  sizes,
  className,
  variant = "card",
  kind,
  subtype,
}: RecordVisualProps) {
  if (image) {
    return (
      <Image
        src={image}
        alt={imageAlt ?? `${name} visual record`}
        fill
        priority={priority}
        sizes={sizes}
        className={cn("object-cover", className)}
      />
    );
  }

  if (kind && subtype) {
    const plateClass = cn("object-cover", className);
    if (kind === "species") return <SpeciesPlate seed={id} category={subtype} className={plateClass} />;
    if (kind === "city") return <CityPlate seed={id} locationType={subtype} className={plateClass} />;
    if (kind === "vessel") return <FleetSchematic seed={id} shipClass={subtype} className={plateClass} />;
    return <StationPlate seed={id} stationClass={subtype} className={plateClass} />;
  }

  const hue = hueFromId(id);
  const initials = name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(ellipse 80% 70% at 50% 35%, hsl(${hue} 55% 22%), #05070f 72%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(77,232,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(77,232,255,0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse at center, black, transparent 78%)",
        }}
      />
      <div
        className="absolute rounded-full border"
        style={{ width: "58%", aspectRatio: "1", borderColor: `hsla(${hue}, 80%, 70%, 0.35)` }}
      />
      <div
        className="absolute rounded-full border border-dashed"
        style={{ width: "40%", aspectRatio: "1", borderColor: `hsla(${hue}, 80%, 70%, 0.25)` }}
      />
      <span
        className={cn(
          "relative font-display tracking-[0.12em] text-ink/90",
          variant === "hero" ? "text-7xl" : "text-4xl",
        )}
        style={{ textShadow: `0 0 30px hsla(${hue}, 90%, 70%, 0.45)` }}
      >
        {initials}
      </span>
      <span className="absolute right-3 bottom-3 font-display text-[0.5rem] tracking-[0.24em] text-cyan/70 uppercase">
        {id}
      </span>
    </div>
  );
}
