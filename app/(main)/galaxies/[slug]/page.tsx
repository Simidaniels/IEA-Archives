import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("galaxy");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("galaxy", slug, "Galaxies");
}

export default async function GalaxyPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("galaxy", slug, "/galaxies", "Galaxies");
}
