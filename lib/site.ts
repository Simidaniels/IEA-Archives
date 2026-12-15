export const site = {
  name: "I.E.A. Multiverse Archive",
  shortName: "I.E.A.",
  agency: "Interdimensional Exploration Archive",
  tagline: "Reality is only the beginning.",
  description:
    "A classified sci-fi exploration archive from the Interdimensional Exploration Agency. Catalogue fictional universes, galaxies, civilizations, anomalies, missions and transmissions across the multiverse.",
  established: "2847",
  cycle: "Cycle 09 / 2857",
  clearance: "RECRUIT CLEARANCE · TIER 1",
  url: "https://example.org",
} as const;

export interface NavLink {
  href: string;
  label: string;
  code: string;
  note?: string;
}

export interface NavGroup {
  label: string;
  code: string;
  blurb: string;
  items: NavLink[];
}

/**
 * Grouped primary navigation. The archive has outgrown a single bar, so the
 * desktop header exposes mega menus and the mobile menu presents the same
 * groups as labelled sections. Nothing is removed from the archive; it is
 * merely filed.
 */
export const navGroups: NavGroup[] = [
  {
    label: "Explore",
    code: "01",
    blurb: "The shape of the multiverse and the doors between its realities.",
    items: [
      { href: "/multiverse-map", label: "Multiverse Map", code: "01.1", note: "Interactive reality chart" },
      { href: "/universes", label: "Universes", code: "01.2", note: "Ten catalogued realities" },
      { href: "/galaxies", label: "Galaxies", code: "01.3" },
      { href: "/gateways", label: "Gateways", code: "01.4", note: "Thresholds and doors" },
      { href: "/anomalies", label: "Anomalies", code: "01.5" },
      { href: "/events", label: "Cosmic Events", code: "01.6" },
      { href: "/travel-simulator", label: "Travel Simulator", code: "01.7", note: "Operate a gateway jump" },
      { href: "/hangars", label: "Spacecraft Hangars", code: "01.8", note: "Fleet yards inspection" },
      { href: "/lost-worlds", label: "Lost Worlds", code: "01.9", note: "Worlds that are no longer there" },
    ],
  },
  {
    label: "Life & Civilizations",
    code: "02",
    blurb: "Species, settlements and the political bodies that claim them.",
    items: [
      { href: "/species", label: "Species", code: "02.1", note: "Biological encyclopedia" },
      { href: "/civilizations", label: "Civilizations", code: "02.2" },
      { href: "/cities", label: "Cities & Settlements", code: "02.3" },
      { href: "/factions", label: "Factions", code: "02.4" },
      { href: "/senate", label: "Continuum Senate", code: "02.5", note: "Treaties and votes" },
    ],
  },
  {
    label: "Agency",
    code: "03",
    blurb: "The people, missions and expeditions behind the archive.",
    items: [
      { href: "/agency", label: "The Agency", code: "03.1" },
      { href: "/personnel", label: "Personnel", code: "03.2" },
      { href: "/missions", label: "Missions", code: "03.3" },
      { href: "/expeditions", label: "Expeditions", code: "03.4", note: "Missing and returned" },
      { href: "/conflicts", label: "Conflicts", code: "03.5" },
    ],
  },
  {
    label: "Intelligence",
    code: "04",
    blurb: "Cases, threats and the questions the Directorate has not closed.",
    items: [
      { href: "/case-files", label: "Case Files", code: "04.1" },
      { href: "/threat-monitor", label: "Threat Monitor", code: "04.2" },
      { href: "/entities", label: "Unknown Entities", code: "04.3" },
      { href: "/zero-point", label: "The Zero Point", code: "04.4", note: "Datum investigation" },
      { href: "/chronicles", label: "Chronicles", code: "04.5" },
      { href: "/storyline", label: "Storyline", code: "04.6" },
      { href: "/relics", label: "Relic Database", code: "04.7", note: "Recovered objects under seal" },
      { href: "/missing-expeditions", label: "Missing Expeditions", code: "04.8", note: "Crews that did not return" },
    ],
  },
  {
    label: "Technology",
    code: "05",
    blurb: "Engineering, fleet, stations and the materials that move them.",
    items: [
      { href: "/technology", label: "Technology", code: "05.1" },
      { href: "/research", label: "Research & Development", code: "05.2", note: "Programme register" },
      { href: "/fleet", label: "Fleet Registry", code: "05.3" },
      { href: "/stations", label: "Stations", code: "05.4" },
      { href: "/resources", label: "Resources", code: "05.5" },
      { href: "/engineering", label: "Engineering Laboratory", code: "05.6", note: "Inspect and compare hulls" },
      { href: "/manufacturers", label: "Manufacturers", code: "05.7", note: "The yards that built the fleet" },
    ],
  },
  {
    label: "Operations",
    code: "06",
    blurb: "Simulations and instruments for reading the continuum.",
    items: [
      { href: "/markets", label: "Markets & Trade", code: "06.1", note: "Simulated commerce" },
      { href: "/expedition-builder", label: "Expedition Builder", code: "06.2" },
      { href: "/incident-simulator", label: "Incident Simulator", code: "06.3" },
      { href: "/scanner", label: "Reality Scanner", code: "06.4" },
      { href: "/decoder", label: "Signal Decoder", code: "06.5" },
      { href: "/translator", label: "Alien Translator", code: "06.6" },
      { href: "/observatory", label: "Observatory", code: "06.7" },
      { href: "/flight-simulator", label: "Flight Simulator", code: "06.8", note: "Pilot the Wayfarer · 3D" },
    ],
  },
  {
    label: "Archives",
    code: "07",
    blurb: "The record itself: published files and sealed holdings.",
    items: [
      { href: "/archive", label: "Archive Index", code: "07.1" },
      { href: "/archives", label: "Deep Archives", code: "07.2" },
      { href: "/black-archives", label: "Black Archives", code: "07.3", note: "Sealed excerpts" },
      { href: "/transmissions", label: "Transmissions", code: "07.4" },
      { href: "/explorer", label: "Explorer Identity", code: "07.5", note: "Local progress" },
    ],
  },
];

/** Flat list of every destination, for the footer and sitemap-style links. */
export const allNavLinks: NavLink[] = navGroups.flatMap((group) => group.items);

/** Home stays a direct link in the header; it is not a mega menu. */
export const homeNav: NavLink = { href: "/", label: "Home", code: "00" };

export const featuredNav: NavLink = {
  href: "/transmissions",
  label: "Transmissions",
  code: "08",
  note: "Live signal feed",
};
