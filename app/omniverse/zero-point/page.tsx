import { redirect } from "next/navigation";

/** Retired: the Zero Point connection is now part of The Presence dossier. */
export default function Page() {
  redirect("/omniverse/presence");
}
