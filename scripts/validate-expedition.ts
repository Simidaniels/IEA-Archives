/**
 * Expedition dataset integrity check: every galaxy → system → star/planet →
 * landing-zone reference in lib/exploration must resolve, IDs must be unique,
 * and only landable planets may define landing zones.
 * Run with: npm run validate:expedition
 */
import {
  GALAXY,
  PLANETS,
  STAR_SYSTEMS,
  validateExplorationData,
} from "../lib/exploration/galaxy-data";

const errors = validateExplorationData();

const landable = PLANETS.filter((p) => p.landingAvailable).length;
if (PLANETS.some((p) => !p.landingAvailable && p.classification !== "GAS GIANT")) {
  errors.push("A non-gas-giant planet is marked unlandable — check the dataset intent.");
}
if (GALAXY.starSystemIds.length !== STAR_SYSTEMS.length) {
  errors.push(`GALAXY lists ${GALAXY.starSystemIds.length} systems but ${STAR_SYSTEMS.length} exist.`);
}

if (errors.length > 0) {
  console.error(`Expedition validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `Expedition validation passed: ${GALAXY.designation} "${GALAXY.name}" (${GALAXY.morphology?.type ?? "spiral"}, ${GALAXY.morphology?.armCount ?? 2} arms), ${STAR_SYSTEMS.length} star systems, ${PLANETS.length} planets (${landable} landable, ${PLANETS.length - landable} observation-only).`,
);
