import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("conflict");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("conflict", slug, "Conflicts");
}

export default async function ConflictRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("conflict", slug, "/conflicts", "Conflicts");
}