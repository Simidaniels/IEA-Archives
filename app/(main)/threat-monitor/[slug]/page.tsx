import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("threat");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("threat", slug, "Threat Monitor");
}

export default async function ThreatRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("threat", slug, "/threat-monitor", "Threat Monitor");
}
