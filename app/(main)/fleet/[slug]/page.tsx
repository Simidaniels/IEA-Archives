import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("vessel");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("vessel", slug, "Fleet");
}

export default async function VesselRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("vessel", slug, "/fleet", "Fleet");
}