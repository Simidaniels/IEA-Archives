import { redirect } from "next/navigation";

/** Retired: classified material now lives under Forbidden Observations. */
export default function Page() {
  redirect("/omniverse/forbidden");
}
