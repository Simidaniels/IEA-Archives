import { redirect } from "next/navigation";

/** Retired: the registry view is explored through the independent Explorer. */
export default function Page() {
  redirect("/omniverse/explorer");
}
