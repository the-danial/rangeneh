import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { isGoogleOAuthConfigured } from "@/lib/sms";
import {
  OAUTH_COOKIE,
  createPkceChallenge,
  resolveRequestOrigin,
  safeRedirectPath,
  signOAuthState,
  userCookieOptions,
} from "@/lib/userAuth";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const origin = resolveRequestOrigin(request);
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(`${origin}/login?error=google_not_configured`);
  }

  const url = new URL(request.url);
  const next = safeRedirectPath(url.searchParams.get("next"));
  const state = randomBytes(24).toString("hex");
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createPkceChallenge(codeVerifier);
  const redirectUri = `${origin}/api/auth/google/callback`;

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("state", state);
  googleUrl.searchParams.set("code_challenge", codeChallenge);
  googleUrl.searchParams.set("code_challenge_method", "S256");
  googleUrl.searchParams.set("prompt", "select_account");

  const signedState = await signOAuthState({ state, codeVerifier, next, origin });
  const response = NextResponse.redirect(googleUrl.toString());
  response.cookies.set(OAUTH_COOKIE, signedState, userCookieOptions(600));
  return response;
}
