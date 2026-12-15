import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("relic");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("relic", slug, "Relic");
}

export default async function RelicRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("relic", slug, "/relics", "Relics");
}
