import type { Metadata } from "next";
import { WayfarerExperience } from "@/components/wayfarer/wayfarer-experience";

export const metadata: Metadata = {
  title: "THE WAYFARER: FIRST CONTACT — Mission: The Anomaly",
  description:
    "A classified I.E.A. field investigation. Explore an unidentified extraterrestrial environment, investigate an anomaly, and establish first contact.",
};

/**
 * Dedicated fullscreen mission route (`/flight-simulator`).
 * Renders under the root layout only (no archive/Omniverse chrome).
 */
export default function FlightSimulatorPage() {
  return <WayfarerExperience />;
}
