import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("technology");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("technology", slug, "Technology");
}

export default async function TechnologyRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("technology", slug, "/technology", "Technology");
}