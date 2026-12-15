import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("expedition");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("expedition", slug, "Expeditions");
}

export default async function ExpeditionRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("expedition", slug, "/expeditions", "Expeditions");
}