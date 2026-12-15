import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("transmission");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("transmission", slug, "Transmissions");
}

export default async function TransmissionPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("transmission", slug, "/transmissions", "Transmissions");
}
