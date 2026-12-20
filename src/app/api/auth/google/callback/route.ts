import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { randomUUID } from "crypto";
import { DatabaseNotConfiguredError, withTransaction } from "@/lib/db";
import { isGoogleOAuthConfigured } from "@/lib/sms";
import {
  OAUTH_COOKIE,
  USER_COOKIE,
  createUserSession,
  normalizeEmail,
  resolveRequestOrigin,
  userCookieOptions,
  verifyOAuthState,
} from "@/lib/userAuth";

export const runtime = "nodejs";

const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

function redirectWithError(origin: string, code: string) {
  const response = NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(code)}`);
  response.cookies.set(OAUTH_COOKIE, "", userCookieOptions(0));
  return response;
}

export async function GET(request: Request) {
  const fallbackOrigin = resolveRequestOrigin(request);
  const url = new URL(request.url);
  const oauthError = url.searchParams.get("error");
  if (oauthError) {
    return redirectWithError(
      fallbackOrigin,
      oauthError === "access_denied" ? "google_cancelled" : "google_failed"
    );
  }

  if (!isGoogleOAuthConfigured()) {
    return redirectWithError(fallbackOrigin, "google_not_configured");
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const oauthState = await verifyOAuthState(cookieStore.get(OAUTH_COOKIE)?.value);

  if (!code || !state || !oauthState || oauthState.state !== state) {
    return redirectWithError(fallbackOrigin, "oauth_state_invalid");
  }

  const origin = oauthState.origin || fallbackOrigin;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: oauthState.codeVerifier,
      }).toString(),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      console.error("Google token exchange failed:", tokenRes.status);
      return redirectWithError(origin, "google_token_failed");
    }

    const tokenJson = (await tokenRes.json()) as { id_token?: string };
    if (!tokenJson.id_token) {
      return redirectWithError(origin, "google_token_failed");
    }

    const { payload } = await jwtVerify(tokenJson.id_token, GOOGLE_JWKS, {
      audience: process.env.GOOGLE_CLIENT_ID!,
      issuer: ["https://accounts.google.com", "accounts.google.com"],
    });

    const sub = typeof payload.sub === "string" ? payload.sub : "";
    const rawEmail = typeof payload.email === "string" ? payload.email : "";
    const emailVerified = payload.email_verified === true;
    const googleName =
      typeof payload.name === "string" && payload.name.trim() ? payload.name.trim().slice(0, 80) : "";
    const avatarUrl = typeof payload.picture === "string" ? payload.picture : null;

    if (!sub || !rawEmail || !emailVerified) {
      return redirectWithError(origin, "google_email_unverified");
    }

    const email = normalizeEmail(rawEmail);

    const authResult = await withTransaction(async (client) => {
      const oauthMatch = await client.query<{
        user_id: string;
        role: string;
        status: string;
        name: string;
        avatar_url: string | null;
      }>(
        `SELECT u.id AS user_id, u.role, u.status, u.name, u.avatar_url
         FROM oauth_accounts oa
         JOIN users u ON u.id = oa.user_id
         WHERE oa.provider = 'google' AND oa.provider_account_id = $1
         LIMIT 1
         FOR UPDATE OF u`,
        [sub]
      );

      if (oauthMatch.rows[0]) {
        const existing = oauthMatch.rows[0];
        if (existing.status !== "active") {
          return { blocked: true as const };
        }
        await client.query(
          `UPDATE users
           SET email = COALESCE(email, $2),
               email_verified = true,
               avatar_url = COALESCE(avatar_url, $3),
               name = CASE WHEN name = '' OR name LIKE 'کاربر %' THEN COALESCE(NULLIF($4, ''), name) ELSE name END,
               updated_at = now()
           WHERE id = $1`,
          [existing.user_id, email, avatarUrl, googleName]
        );
        return { blocked: false as const, userId: existing.user_id, role: existing.role };
      }

      const emailMatch = await client.query<{
        id: string;
        role: string;
        status: string;
        email_verified: boolean;
      }>(`SELECT id, role, status, email_verified FROM users WHERE LOWER(email) = $1 LIMIT 1 FOR UPDATE`, [
        email,
      ]);

      if (emailMatch.rows[0]) {
        const existing = emailMatch.rows[0];
        if (existing.status !== "active") {
          return { blocked: true as const };
        }
        // If an unverified account claimed this email earlier, clear unverified password & sessions to prevent pre-hijacking
        if (!existing.email_verified) {
          await client.query(`UPDATE users SET password_hash = NULL WHERE id = $1`, [existing.id]);
          await client.query(
            `UPDATE user_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`,
            [existing.id]
          );
        }
        await client.query(
          `UPDATE users
           SET email_verified = true,
               avatar_url = COALESCE(avatar_url, $2),
               name = CASE WHEN name = '' THEN COALESCE(NULLIF($3, ''), 'کاربر رنگنه') ELSE name END,
               updated_at = now()
           WHERE id = $1`,
          [existing.id, avatarUrl, googleName]
        );
        await client.query(
          `INSERT INTO oauth_accounts (id, user_id, provider, provider_account_id, email)
           VALUES ($1, $2, 'google', $3, $4)
           ON CONFLICT (provider, provider_account_id) DO NOTHING`,
          [randomUUID(), existing.id, sub, email]
        );
        return { blocked: false as const, userId: existing.id, role: existing.role };
      }

      const newUserId = randomUUID();
      const displayName = googleName || email.split("@")[0] || "کاربر رنگنه";
      await client.query(
        `INSERT INTO users (id, email, email_verified, name, avatar_url, role, status)
         VALUES ($1, $2, true, $3, $4, 'customer', 'active')`,
        [newUserId, email, displayName, avatarUrl]
      );
      await client.query(
        `INSERT INTO oauth_accounts (id, user_id, provider, provider_account_id, email)
         VALUES ($1, $2, 'google', $3, $4)`,
        [randomUUID(), newUserId, sub, email]
      );
      return { blocked: false as const, userId: newUserId, role: "customer" };
    });

    if (authResult.blocked) {
      return redirectWithError(origin, "account_suspended");
    }

    const session = await createUserSession({
      userId: authResult.userId,
      role: authResult.role,
      authMethod: "google",
      request,
    });

    const response = NextResponse.redirect(`${origin}${oauthState.next}`);
    response.cookies.set(OAUTH_COOKIE, "", userCookieOptions(0));
    response.cookies.set(USER_COOKIE, session.token, userCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return redirectWithError(origin, "database_not_configured");
    }
    console.error("Google callback error:", error);
    return redirectWithError(origin, "google_failed");
  }
}
