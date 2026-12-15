import { redirect } from "next/navigation";

/** Retired in the independence upgrade: clusters no longer organise the realm. */
export default function Page() {
  redirect("/omniverse");
}
