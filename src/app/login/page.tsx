import LoginPage from "@/components/pages/LoginPage";
import { isDatabaseConfigured } from "@/lib/db";
import { getPhoneOtpMode, isGoogleOAuthConfigured } from "@/lib/sms";
import { getAuthenticatedUser, safeRedirectPath } from "@/lib/userAuth";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const user = await getAuthenticatedUser();

  return (
    <LoginPage
      initialUser={user}
      googleEnabled={isGoogleOAuthConfigured()}
      phoneOtpMode={getPhoneOtpMode()}
      databaseConfigured={isDatabaseConfigured()}
      nextPath={safeRedirectPath(params.next)}
      oauthError={typeof params.error === "string" ? params.error : null}
    />
  );
}
