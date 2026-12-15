import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("station");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("station", slug, "Stations");
}

export default async function StationRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("station", slug, "/stations", "Stations");
}