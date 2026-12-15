import type { AlienLanguage } from "@/lib/types";

/**
 * Internally consistent fictional languages. The romanisation is a notation
 * invented for this archive; none of this is presented as real linguistics.
 */
export const languages: AlienLanguage[] = [
  {
    id: "LNG-001",
    name: "Veyric",
    species: "Veyre",
    civilizationId: "CIV-002",
    description:
      "The written register of the Veyre, designed to survive semantic erosion. Veyric favours structure over sequence: a phrase's meaning is carried by the relation between glyphs, not their order. The archive's transliteration is a human convenience and is marked as such.",
    glyphs: [
      { symbol: "⟡", roman: "vey", meaning: "continuity / that which persists" },
      { symbol: "⌖", roman: "ral", meaning: "position / fixed point" },
      { symbol: "⌇", roman: "eth", meaning: "erasure / that which is forgotten" },
      { symbol: "◬", roman: "kor", meaning: "structure / the built" },
      { symbol: "⊚", roman: "nul", meaning: "observation / the seen" },
      { symbol: "∿", roman: "sha", meaning: "time / the flow" },
      { symbol: "⊞", roman: "mir", meaning: "record / the kept" },
      { symbol: "◈", roman: "tal", meaning: "agreement / two who agree" },
      { symbol: "⌑", roman: "ven", meaning: "return / the coming back" },
      { symbol: "⊘", roman: "dae", meaning: "refusal / the not" },
    ],
    lexicon: [
      { term: "vey-kor", translation: "the structure that persists", confidence: "HIGH" },
      { term: "eth-nul", translation: "the forgotten seen", confidence: "MODERATE" },
      { term: "mir-tal", translation: "agreed record", confidence: "HIGH" },
      { term: "sha-ven", translation: "return in time", confidence: "MODERATE" },
      { term: "dae-eth", translation: "refusal to forget", confidence: "LOW" },
      { term: "vey-ral", translation: "fixed continuity", confidence: "MODERATE" },
    ],
    phrases: [
      { original: "⟡⌖ ⊚◈", translation: "The fixed continuity is observed and agreed.", confidence: "HIGH" },
      { original: "⌇⊚ ⊘⌇", translation: "What is seen is forgotten; do not forget.", confidence: "MODERATE" },
      { original: "⊞◈ ⌇⊘", translation: "The record agrees. The erasure refuses.", confidence: "LOW" },
      { original: "∿⌑ ⊞◬", translation: "Time returns to the kept structure.", confidence: "MODERATE" },
    ],
  },
  {
    id: "LNG-002",
    name: "Choir Script",
    species: "Null Choir",
    civilizationId: "CIV-005",
    description:
      "A notation derived from the Choir Hymn's catalogue structure. It is not known whether the Choir uses glyphs at all; these marks are the archive's attempt to draw the entry signatures. The confidence values are the archive's, and they are low.",
    glyphs: [
      { symbol: "⌁", roman: "entry", meaning: "one listed thing" },
      { symbol: "◌", roman: "gap", meaning: "a listed thing no longer measurable" },
      { symbol: "⧉", roman: "pair", meaning: "two entries sharing a signature" },
      { symbol: "⋔", roman: "cross", meaning: "an entry matching a known region" },
      { symbol: "⍟", roman: "all", meaning: "the whole of the list" },
      { symbol: "⌾", roman: "read", meaning: "that the list has been observed" },
    ],
    lexicon: [
      { term: "⌁⋔", translation: "entry matching a known region", confidence: "MODERATE" },
      { term: "◌⌁", translation: "a gap between entries", confidence: "LOW" },
      { term: "⧉⍟", translation: "the paired whole", confidence: "LOW" },
      { term: "⌾◌", translation: "the read gap", confidence: "LOW" },
    ],
    phrases: [
      { original: "⍟ ⌁⋔ ◌", translation: "The whole list includes a known region and a gap.", confidence: "LOW" },
      { original: "⌾ ⧉ ◌", translation: "Reading the paired gaps changes the count.", confidence: "LOW" },
    ],
  },
];

export function getLanguage(id: string): AlienLanguage | undefined {
  return languages.find((language) => language.id === id);
}
