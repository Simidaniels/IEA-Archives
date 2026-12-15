import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { StoryEngine } from "@/components/story/story-engine";

export const metadata: Metadata = {
  title: "The Ninth Line",
  description: "An interactive branching investigation into the multiverse's largest mystery, with revisitable chapters and multiple endings.",
};

export default function StorylinePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Storyline"
        eyebrow="Interactive narrative"
        title="The Ninth Line"
        description="A branching investigation in which your decisions determine what the archive reveals. Chapters can be revisited, choices can be replayed, and three endings are reachable. Progress is stored locally in your explorer identity."
        classification="RESTRICTED"
        meta="04 chapters deep · 03 endings"
      />
      <div className="mt-10">
        <StoryEngine />
      </div>
    </div>
  );
}
