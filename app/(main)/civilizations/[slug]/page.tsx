import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("civilization");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("civilization", slug, "Civilizations");
}

export default async function CivilizationPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("civilization", slug, "/civilizations", "Civilizations");
}
