import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("experiment");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("experiment", slug, "Research & Development");
}

export default async function ExperimentRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("experiment", slug, "/research", "Research & Development");
}