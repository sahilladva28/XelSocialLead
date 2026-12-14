import { redirect } from "next/navigation";

export default function LegacyLifecycleRedirect() {
  redirect("/campaigns");
}
