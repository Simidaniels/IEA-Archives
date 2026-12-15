import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("mission");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("mission", slug, "Missions");
}

export default async function MissionPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("mission", slug, "/missions", "Missions");
}
