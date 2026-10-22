import SiteNav from "@/components/SiteNav";
import { fetchCurrentUser } from "@/lib/current-user";

export default async function SiteHeader() {
  const user = await fetchCurrentUser();
  return <SiteNav portfolioUrl={process.env.LOGIN_BASE_URL ?? "/"} email={user?.email ?? null} />;
}
