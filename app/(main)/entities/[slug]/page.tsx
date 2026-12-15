import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("entity");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("entity", slug, "Unknown Entities");
}

export default async function EntityRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("entity", slug, "/entities", "Unknown Entities");
}