import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("city");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("city", slug, "Cities");
}

export default async function CityRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("city", slug, "/cities", "Cities");
}