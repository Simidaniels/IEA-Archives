import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("lostworld");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("lostworld", slug, "Lost world");
}

export default async function LostWorldRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("lostworld", slug, "/lost-worlds", "Lost Worlds");
}
