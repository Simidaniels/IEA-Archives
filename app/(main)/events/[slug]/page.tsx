import type { Metadata } from "next";
import { detailMetadata, renderDetail, staticParamsFor } from "@/lib/detail-page";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamsFor("event");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return detailMetadata("event", slug, "Cosmic Events");
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  return renderDetail("event", slug, "/events", "Cosmic Events");
}
