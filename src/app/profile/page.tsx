import ProfilePage from "@/components/pages/ProfilePage";
import { getAuthenticatedUser } from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await getAuthenticatedUser();
  return <ProfilePage initialUser={user} />;
}
