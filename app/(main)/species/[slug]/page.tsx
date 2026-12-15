import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("species");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("species", slug, "Species");
}

export default async function SpeciesRecordPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("species", slug, "/species", "Species");
}