import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { StorylineArchive, type StorylineChapterItem } from "@/components/omniverse/storyline-archive";
import { realmLink } from "@/lib/omniverse";
import { presenceChapters } from "@/lib/data/omniverse-archive";

export const metadata: Metadata = {
  title: "PRESENCE — Omniverse Storyline",
  description:
    "Eight chapters of the independent Omniverse investigation: arrival, movement, the second observer, the place that remembers, the unwritten, the presence, the other arrival — and the unresolved. Chapters open as discoveries are earned.",
};

export default function PresenceStorylinePage() {
  const chapters: StorylineChapterItem[] = presenceChapters.map((chapter) => ({
    id: chapter.id,
    chapter: chapter.chapter,
    title: chapter.title,
    summary: chapter.summary,
    body: chapter.body,
    evidence: chapter.evidence,
    requiresDiscoveryId: chapter.requiresDiscoveryId ?? null,
    nextChapterId: chapter.nextChapterId,
    linked: chapter.linkedIds.flatMap((id) => {
      const resolved = realmLink(id);
      return resolved ? [{ id, ...resolved }] : [];
    }),
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Storyline"
        eyebrow="PRESENCE storyline"
        title="The PRESENCE storyline"
        description="Eight chapters of an independent investigation that does not resolve. Later chapters are sealed behind explorer discoveries earned across the realm — structures, entities, locations, phenomena, the Presence itself, the Outer Void's edge, and a Null Gate transit. The story stays open because the evidence does."
        classification="UNRESOLVED"
        meta="Progressive · discovery-gated · unresolved by design"
      />
      <div className="mt-8">
        <StorylineArchive chapters={chapters} />
      </div>
    </div>
  );
}
