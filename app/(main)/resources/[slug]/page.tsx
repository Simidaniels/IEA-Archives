import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("resource");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("resource", slug, "Resources");
}

export default async function ResourceRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("resource", slug, "/resources", "Resources");
}