import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("chronicle");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("chronicle", slug, "Chronicles");
}

export default async function ChroniclePage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("chronicle", slug, "/chronicles", "Chronicles");
}
