import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("universe");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("universe", slug, "Universes");
}

export default async function UniversePage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("universe", slug, "/universes", "Universes");
}
