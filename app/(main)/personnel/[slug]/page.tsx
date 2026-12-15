import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("character");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("character", slug, "Personnel");
}

export default async function PersonnelRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("character", slug, "/personnel", "Personnel");
}
