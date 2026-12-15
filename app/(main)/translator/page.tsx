import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { TranslatorConsole } from "@/components/translator/translator-console";

export const metadata: Metadata = {
  title: "Alien Translator",
  description: "Explore fictional alien languages: Veyric glyphs and the Null Choir script, with lexicon entries and translation confidence.",
};

export default function TranslatorPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Alien Translator"
        eyebrow="Linguistic analysis"
        title="Alien translator"
        description="Two fictional language registers, their glyphs, lexicons and sample phrases. Compose a sequence from the glyph table to test it against the known phrases. None of this represents real alien communication."
        classification="RESTRICTED"
        meta="02 registers · confidence values are in-universe"
      />
      <div className="mt-10">
        <TranslatorConsole />
      </div>
    </div>
  );
}
