import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("anomaly");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("anomaly", slug, "Anomalies");
}

export default async function AnomalyPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("anomaly", slug, "/anomalies", "Anomalies");
}
