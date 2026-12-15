import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("blackarchive");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("blackarchive", slug, "Black Archives");
}

export default async function BlackArchiveRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("blackarchive", slug, "/black-archives", "Black Archives");
}