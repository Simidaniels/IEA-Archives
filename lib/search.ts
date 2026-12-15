import { collections, entityLabels, getRecord, recordHref } from "@/lib/data";
import { caseFiles } from "@/lib/data/case-files";
import { discoveries } from "@/lib/data/discoveries";
import { scanRegions } from "@/lib/data/scans";
import { languages } from "@/lib/data/languages";
import { senateTreaties, senateVotes, tradeRoutes } from "@/lib/data/trade";
import { zeroPointFiles } from "@/lib/data/zero-point";
import { zeroPointEvidence } from "@/lib/data/zero-point-evidence";
import { manufacturers } from "@/lib/data/manufacturers";
import { storyChapters } from "@/lib/data/story";
import {
  higherDimensions,
  multiverseClusters,
  omniversalAnomalies,
  omniversalEntities,
  omniverseChapters,
  originRealities,
  outerVoidRecords,
} from "@/lib/data/omniverse";
import { navGroups } from "@/lib/site";
import type { EntityType } from "@/lib/types";

/**
 * Central search index. Every existing dataset is normalised into one
 * searchable shape at build time — the lore lives in its original data
 * files, never duplicated here. To index a future category, add its records
 * to `collections` (automatic) or one `push` call below (standalone data).
 */
export interface SearchEntry {
  id: string;
  title: string;
  category: string;
  description: string;
  classification?: string;
  status?: string;
  route: string;
  /** Lower-cased scoring fields, precomputed at index time. */
  nameLower: string;
  idLower: string;
  keywordsLower: string;
  descriptionLower: string;
}

const EXTRA_PAGES: { href: string; title: string; description: string; keywords: string }[] = [
  { href: "/omniverse", title: "The Omniverse", description: "The totality of existence — beyond every multiverse the agency has catalogued.", keywords: "omniverse totality existence boundary" },
  { href: "/scanner", title: "Reality Scanner", description: "Scan regions across the continuum for anomalies and signatures.", keywords: "scanner scan regions survey instruments" },
  { href: "/decoder", title: "Signal Decoder", description: "Decode transmissions and signal fragments.", keywords: "decoder decode signals transmissions" },
  { href: "/translator", title: "Alien Translator", description: "Translate alien languages, glyphs and phrases.", keywords: "translator languages glyphs lexicon translation" },
  { href: "/expedition-builder", title: "Expedition Builder", description: "Assemble an expedition: crew, vessel and destination.", keywords: "expedition builder assemble crew vessel mission planning" },
  { href: "/incident-simulator", title: "Incident Simulator", description: "Simulate archive incidents and responses.", keywords: "incident simulator simulation threats incidents" },
  { href: "/observatory", title: "Observatory", description: "Observation deck for records across the archive.", keywords: "observatory observation deck records" },
  { href: "/explorer", title: "Explorer Record", description: "Your explorer progression: discoveries, chapters and scans unlocked.", keywords: "explorer progression discoveries record player" },
  { href: "/markets", title: "Markets & Trade", description: "Trade routes, commodities and market intelligence.", keywords: "markets trade routes commerce commodities" },
  { href: "/agency", title: "The Agency", description: "The Interdimensional Exploration Agency: charter, divisions and history.", keywords: "agency iea charter divisions headquarters spire" },
];

let cachedIndex: SearchEntry[] | null = null;

export function buildSearchIndex(): SearchEntry[] {
  if (cachedIndex) return cachedIndex;

  const byKey = new Map<string, SearchEntry>();
  const push = (entry: Omit<SearchEntry, "nameLower" | "idLower" | "keywordsLower" | "descriptionLower"> & { keywords?: string }) => {
    const key = `${entry.id}|${entry.route}`;
    if (byKey.has(key)) return;
    byKey.set(key, {
      ...entry,
      nameLower: entry.title.toLowerCase(),
      idLower: entry.id.toLowerCase(),
      keywordsLower: (entry.keywords ?? "").toLowerCase(),
      descriptionLower: entry.description.toLowerCase(),
    });
  };

  /* Every collection record (universes → lost worlds), with related-record
     names folded into its keywords so cross-entity searches land here too. */
  for (const type of Object.keys(collections) as EntityType[]) {
    for (const record of collections[type]) {
      const relatedNames = record.relations
        .map((relation) => getRecord(relation.id)?.record.name ?? "")
        .filter(Boolean)
        .join(" ");
      const metaText = record.meta.map((field) => `${field.label} ${field.value}`).join(" ");
      push({
        id: record.id,
        title: record.name,
        category: entityLabels[type],
        description: record.summary,
        classification: record.classification,
        status: record.status,
        route: recordHref(type, record.slug),
        keywords: `${record.designation} ${record.tags.join(" ")} ${metaText} ${relatedNames}`,
      });
    }
  }

  /* Standalone lore datasets. */
  for (const file of caseFiles) {
    push({
      id: file.id,
      title: file.title,
      category: "Case file",
      description: file.summary,
      classification: file.classification,
      status: file.status,
      route: `/case-files/${file.slug}`,
      keywords: `${file.caseId} ${file.anomalyIds.join(" ")} ${file.missionIds.join(" ")}`,
    });
  }
  for (const discovery of discoveries) {
    push({
      id: discovery.id,
      title: discovery.name,
      category: "Discovery",
      description: `${discovery.clue} ${discovery.summary}`,
      classification: discovery.classification,
      route: "/explorer",
      keywords: discovery.reward,
    });
  }
  for (const region of scanRegions) {
    push({
      id: region.id,
      title: region.name,
      category: "Scanner region",
      description: region.description,
      route: "/scanner",
      keywords: region.results.map((result) => result.label).join(" "),
    });
  }
  for (const language of languages) {
    push({
      id: language.id,
      title: language.name,
      category: "Language",
      description: language.description,
      route: "/translator",
      keywords: `${language.species} ${language.lexicon.map((entry) => entry.term).join(" ")}`,
    });
  }
  for (const route of tradeRoutes) {
    push({
      id: route.id,
      title: route.name,
      category: "Trade route",
      description: route.description,
      status: route.status,
      route: "/markets",
      keywords: `${route.fromCityId} ${route.toCityId} ${route.commodityIds.join(" ")}`,
    });
  }
  for (const vote of senateVotes) {
    push({
      id: vote.id,
      title: vote.motion,
      category: "Senate vote",
      description: vote.note,
      status: vote.result,
      route: "/senate",
      keywords: vote.date,
    });
  }
  for (const treaty of senateTreaties) {
    push({
      id: treaty.id,
      title: treaty.name,
      category: "Senate treaty",
      description: treaty.summary,
      status: treaty.status,
      route: "/senate",
      keywords: treaty.parties.join(" "),
    });
  }
  for (const file of zeroPointFiles) {
    push({
      id: file.id,
      title: file.title,
      category: "Zero Point finding",
      description: file.summary,
      classification: file.classification,
      status: file.era,
      route: `/zero-point#${file.id}`,
      keywords: file.evidence.join(" "),
    });
  }
  for (const evidence of zeroPointEvidence) {
    push({
      id: evidence.id,
      title: evidence.title,
      category: "Zero Point evidence",
      description: evidence.summary,
      classification: evidence.classification,
      status: evidence.status,
      route: `/zero-point#${evidence.id}`,
      keywords: `${evidence.category} ${evidence.source} ${evidence.location}`,
    });
  }
  for (const manufacturer of manufacturers) {
    push({
      id: manufacturer.id,
      title: manufacturer.name,
      category: "Manufacturer",
      description: manufacturer.description,
      status: manufacturer.status,
      route: `/manufacturers#${manufacturer.id}`,
      keywords: `${manufacturer.specialty} ${manufacturer.notableClasses.join(" ")} ${manufacturer.period}`,
    });
  }
  for (const chapter of storyChapters) {
    push({
      id: chapter.id,
      title: chapter.title,
      category: "Storyline chapter",
      description: chapter.setup,
      route: "/storyline",
      keywords: chapter.choices.map((choice) => choice.label).join(" "),
    });
  }

  /* Omniverse sections. */
  for (const cluster of multiverseClusters) {
    push({
      id: cluster.id,
      title: cluster.name,
      category: "Multiverse cluster",
      description: cluster.summary,
      classification: cluster.classification,
      status: cluster.observationStatus,
      route: `/omniverse/clusters#${cluster.id}`,
      keywords: `${cluster.containedUniverseIds.join(" ")} ${cluster.stability}`,
    });
  }
  for (const dimension of higherDimensions) {
    push({
      id: dimension.id,
      title: dimension.name,
      category: "Higher dimension",
      description: dimension.description,
      classification: dimension.classification,
      status: dimension.category,
      route: `/omniverse/dimensions#${dimension.id}`,
    });
  }
  for (const entity of omniversalEntities) {
    push({
      id: entity.id,
      title: entity.name,
      category: "Omniversal entity",
      description: entity.characteristics,
      classification: entity.classification,
      status: entity.threat,
      route: `/omniverse/entities#${entity.id}`,
      keywords: `${entity.category} ${entity.behaviour}`,
    });
  }
  for (const anomaly of omniversalAnomalies) {
    push({
      id: anomaly.id,
      title: anomaly.name,
      category: "Omniversal anomaly",
      description: anomaly.behaviour,
      classification: anomaly.classification,
      status: anomaly.threat,
      route: `/omniverse/anomalies#${anomaly.id}`,
      keywords: `${anomaly.category} ${anomaly.symptoms.join(" ")}`,
    });
  }
  for (const origin of originRealities) {
    push({
      id: origin.id,
      title: origin.name,
      category: "Origin reality",
      description: origin.description,
      classification: origin.classification,
      route: `/omniverse/origins#${origin.id}`,
      keywords: origin.hypothesis,
    });
  }
  for (const record of outerVoidRecords) {
    push({
      id: record.id,
      title: record.title,
      category: "Outer Void record",
      description: record.summary,
      classification: record.classification,
      status: record.reliability,
      route: `/omniverse/outer-void#${record.id}`,
    });
  }
  for (const chapter of omniverseChapters) {
    push({
      id: chapter.id,
      title: `${chapter.chapter} — ${chapter.title}`,
      category: "Omniverse storyline",
      description: chapter.summary,
      route: `/omniverse/storyline#${chapter.id}`,
      keywords: chapter.evidence.join(" "),
    });
  }

  /* Archive sections themselves (from the live navigation), deduplicated. */
  for (const group of navGroups) {
    for (const item of group.items) {
      push({
        id: `PAGE:${item.href}`,
        title: item.label,
        category: "Archive section",
        description: item.note ?? `${group.label} division`,
        status: item.code,
        route: item.href,
        keywords: `${group.label} ${item.code}`,
      });
    }
  }
  for (const page of EXTRA_PAGES) {
    push({
      id: `PAGE:${page.href}`,
      title: page.title,
      category: "Archive section",
      description: page.description,
      route: page.href,
      keywords: page.keywords,
    });
  }

  cachedIndex = Array.from(byKey.values());
  return cachedIndex;
}

function levenshtein(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j += 1) {
    let previous = rows[0]!;
    rows[0] = j;
    for (let i = 1; i <= a.length; i += 1) {
      const current = rows[i]!;
      rows[i] = Math.min(rows[i]! + 1, rows[i - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return rows[a.length]!;
}

function fuzzyWordMatch(token: string, words: string[]): boolean {
  if (token.length < 5) return false;
  const maxDistance = token.length >= 8 ? 2 : 1;
  return words.some((word) => Math.abs(word.length - token.length) <= maxDistance && levenshtein(token, word) <= maxDistance);
}

/**
 * Scored, multi-token AND search: every token must match somewhere in the
 * record (exact substring in name/ID/keywords/description, or a small
 * edit-distance match on name/ID words for typo tolerance).
 */
export function searchEntries(index: SearchEntry[], rawQuery: string, limit = 30): SearchEntry[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const tokens = query.split(/\s+/).filter(Boolean);

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of index) {
    let score = 0;
    if (entry.idLower === query) score += 120;
    else if (entry.idLower.includes(query)) score += 45;
    if (entry.nameLower === query) score += 80;
    else if (entry.nameLower.startsWith(query)) score += 35;

    let matchedAll = true;
    const nameWords = entry.nameLower.split(/[^a-z0-9-]+/).filter(Boolean);
    const idWords = entry.idLower.split(/[^a-z0-9-]+/).filter(Boolean);
    const keywordWords = entry.keywordsLower.split(/[^a-z0-9-]+/).filter(Boolean);
    for (const token of tokens) {
      let tokenScore = 0;
      if (entry.nameLower.includes(token)) tokenScore = Math.max(tokenScore, entry.nameLower.startsWith(token) ? 34 : 30);
      if (entry.idLower.includes(token)) tokenScore = Math.max(tokenScore, 26);
      if (entry.keywordsLower.includes(token)) tokenScore = Math.max(tokenScore, 15);
      if (entry.descriptionLower.includes(token)) tokenScore = Math.max(tokenScore, 10);
      if (entry.classification?.toLowerCase().includes(token) || entry.status?.toLowerCase().includes(token)) {
        tokenScore = Math.max(tokenScore, 7);
      }
      if (tokenScore === 0) {
        if (fuzzyWordMatch(token, nameWords)) tokenScore = 20;
        else if (fuzzyWordMatch(token, idWords)) tokenScore = 18;
        else if (fuzzyWordMatch(token, keywordWords)) tokenScore = 8;
      }
      if (tokenScore === 0) {
        matchedAll = false;
        break;
      }
      score += tokenScore;
    }
    if (matchedAll) scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
  return scored.slice(0, limit).map((result) => result.entry);
}

export const SUGGESTED_SEARCHES = ["Zero Point", "Veyr", "TECH-001", "Kharvex", "Void"] as const;
