import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { collections, incoming, outgoing } from "@/lib/data";
import { detailSections } from "@/lib/detail";
import { RecordDetail } from "@/components/ui/record-detail";
import type { EntityType } from "@/lib/types";

/** Resolve a record and render its dossier, or 404. Shared by every detail route. */
export function renderDetail(type: EntityType, slug: string, backHref: string, backLabel: string) {
  const record = collections[type].find((candidate) => candidate.slug === slug);
  if (!record) notFound();

  const related = [...outgoing(record), ...incoming(record)];
  const threat =
    "threat" in record ? record.threat : "risk" in record ? record.risk : undefined;
  const sealed =
    type === "universe" && "requiresDiscoveries" in record && record.requiresDiscoveries?.length
      ? { requires: record.requiresDiscoveries }
      : undefined;

  return (
    <RecordDetail
      record={record}
      type={type}
      sections={detailSections(record, type)}
      related={related}
      backHref={backHref}
      backLabel={backLabel}
      threat={threat}
      sealed={sealed}
    />
  );
}

/** Page metadata for a detail route, falling back to the section name. */
export function detailMetadata(type: EntityType, slug: string, fallbackTitle: string): Metadata {
  const record = collections[type].find((candidate) => candidate.slug === slug);
  if (!record) return { title: fallbackTitle };
  return {
    title: `${record.name} (${record.id})`,
    description: record.summary,
    openGraph: {
      title: `${record.name} (${record.id})`,
      description: record.summary,
      ...(record.image
        ? { images: [{ url: record.image, alt: record.imageAlt ?? record.name }] }
        : {}),
    },
  };
}

/** Static params for a collection's detail routes. */
export function staticParamsFor(type: EntityType): { slug: string }[] {
  return collections[type].map((record) => ({ slug: record.slug }));
}
