import { SignJWT, jwtVerify } from "jose";
import { createHash, createHmac, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { dbQuery, isDatabaseConfigured } from "@/lib/db";

export const USER_COOKIE = "rangeneh_user_session";
export const OAUTH_COOKIE = "rangeneh_oauth_state";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 14; // 14 days
export const OTP_TTL_SECONDS = 120;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;

const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "system",
  "support",
  "rangeneh",
  "api",
  "auth",
  "login",
  "register",
  "null",
  "undefined",
]);

export type AuthMethod = "password" | "phone" | "google";

export interface AuthUser {
  id: string;
  username: string | null;
  name: string;
  email: string | null;
  emailVerified: boolean;
  phone: string | null;
  phoneVerified: boolean;
  avatarUrl: string | null;
  role: string;
  isAdmin: boolean;
  hasPassword: boolean;
  authMethods: string[];
  lastLoginAt: string | null;
  createdAt: string;
}

type DbUserRow = {
  id: string;
  username: string | null;
  name: string;
  email: string | null;
  email_verified: boolean;
  phone: string | null;
  phone_verified: boolean;
  password_hash: string | null;
  avatar_url: string | null;
  role: string;
  status: string;
  last_login_at: Date | string | null;
  created_at: Date | string;
};

function getSessionSecret(): Uint8Array {
  const value = process.env.AUTH_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (value) return new TextEncoder().encode(value);
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SESSION_SECRET or ADMIN_SESSION_SECRET is required in production");
  }
  return new TextEncoder().encode("rangeneh-development-only-user-session-secret");
}

function getOtpSecret(): string {
  const value = process.env.AUTH_OTP_SECRET || process.env.AUTH_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SESSION_SECRET is required in production");
  }
  return "rangeneh-development-only-otp-secret";
}

export function userCookieOptions(maxAge = SESSION_DURATION_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function getClientIp(request: Request): string {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip")?.trim();
  if (netlifyIp) return netlifyIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "local";
}

export function toAsciiDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function normalizeIranPhone(raw: string): string | null {
  const digits = toAsciiDigits(raw).replace(/\D/g, "");
  if (/^09\d{9}$/.test(digits)) return digits;
  if (/^989\d{9}$/.test(digits)) return `0${digits.slice(2)}`;
  if (/^00989\d{9}$/.test(digits)) return `0${digits.slice(4)}`;
  if (/^9\d{9}$/.test(digits)) return `0${digits}`;
  return null;
}

export function normalizeUsername(raw: string): string {
  return toAsciiDigits(raw).trim().toLowerCase();
}

export function validateUsername(raw: string): { valid: boolean; username: string; error?: string } {
  const username = normalizeUsername(raw);
  if (username.length < 3 || username.length > 30) {
    return { valid: false, username, error: "نام کاربری باید بین ۳ تا ۳۰ کاراکتر باشد" };
  }
  if (!/^[a-z0-9](?:[a-z0-9._]*[a-z0-9])$/.test(username) || /\.\./.test(username) || /__/.test(username)) {
    return {
      valid: false,
      username,
      error: "نام کاربری فقط می‌تواند شامل حروف انگلیسی، عدد، نقطه و زیرخط باشد",
    };
  }
  if (RESERVED_USERNAMES.has(username)) {
    return { valid: false, username, error: "این نام کاربری قابل استفاده نیست" };
  }
  return { valid: true, username };
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) return "رمز عبور باید حداقل ۸ کاراکتر باشد";
  if (password.length > 128) return "رمز عبور نمی‌تواند بیشتر از ۱۲۸ کاراکتر باشد";
  const hasLetter = /[A-Za-z\u0600-\u06FF]/.test(password);
  const hasNumberOrSymbol = /[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password);
  if (!hasLetter || !hasNumberOrSymbol) {
    return "رمز عبور باید شامل حداقل یک حرف و یک عدد یا نماد باشد";
  }
  return null;
}

function scryptAsync(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, salt);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined): Promise<boolean> {
  if (!storedHash) {
    // Burn comparable CPU time to prevent user-existence timing leaks
    await scryptAsync(password, "rangeneh-dummy-salt-00000000");
    return false;
  }
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex || !/^[0-9a-f]+$/i.test(hashHex)) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scryptAsync(password, salt);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export function generateOtpCode(): string {
  return String(randomInt(100000, 1000000));
}

export function hashOtpCode(phone: string, code: string): string {
  return createHmac("sha256", getOtpSecret()).update(`${phone}:${code}`).digest("hex");
}

export function verifyOtpHash(phone: string, code: string, expectedHash: string): boolean {
  const actualHex = hashOtpCode(phone, code);
  const actual = Buffer.from(actualHex, "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function checkRateLimit(
  key: string,
  limit: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = new Date();
  const res = await dbQuery<{ count: number; reset_at: Date | string }>(
    `SELECT count, reset_at FROM auth_attempts WHERE key = $1`,
    [key]
  );
  const row = res.rows[0];
  if (!row || new Date(row.reset_at) <= now) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (row.count >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((new Date(row.reset_at).getTime() - now.getTime()) / 1000));
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function incrementRateLimit(key: string, windowMs: number): Promise<void> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  await dbQuery(
    `INSERT INTO auth_attempts (key, count, reset_at, updated_at)
     VALUES ($1, 1, $2, $3)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN auth_attempts.reset_at <= $3 THEN 1 ELSE auth_attempts.count + 1 END,
       reset_at = CASE WHEN auth_attempts.reset_at <= $3 THEN $2 ELSE auth_attempts.reset_at END,
       updated_at = $3`,
    [key, resetAt, now]
  );
}

export async function clearRateLimit(key: string): Promise<void> {
  await dbQuery(`DELETE FROM auth_attempts WHERE key = $1`, [key]);
}

export function sanitizeUser(row: DbUserRow, oauthProviders: string[] = []): AuthUser {
  const methods = new Set<string>(oauthProviders);
  if (row.password_hash) methods.add("password");
  if (row.phone && row.phone_verified) methods.add("phone");
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    email: row.email,
    emailVerified: row.email_verified,
    phone: row.phone,
    phoneVerified: row.phone_verified,
    avatarUrl: row.avatar_url,
    role: row.role,
    isAdmin: row.role === "admin",
    hasPassword: Boolean(row.password_hash),
    authMethods: [...methods],
    lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function getUserByIdWithMethods(userId: string): Promise<AuthUser | null> {
  const userRes = await dbQuery<DbUserRow>(
    `SELECT id, username, name, email, email_verified, phone, phone_verified, password_hash, avatar_url, role, status, last_login_at, created_at
     FROM users WHERE id = $1 AND status = 'active' LIMIT 1`,
    [userId]
  );
  const row = userRes.rows[0];
  if (!row) return null;
  const oauthRes = await dbQuery<{ provider: string }>(
    `SELECT provider FROM oauth_accounts WHERE user_id = $1`,
    [userId]
  );
  return sanitizeUser(
    row,
    oauthRes.rows.map((item) => item.provider)
  );
}

export async function createUserSession(params: {
  userId: string;
  role: string;
  authMethod: AuthMethod;
  request: Request;
}): Promise<{ token: string; sessionId: string; expiresAt: Date }> {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  const userAgent = params.request.headers.get("user-agent")?.slice(0, 300) ?? null;
  const ip = getClientIp(params.request);

  await dbQuery(
    `INSERT INTO user_sessions (id, user_id, auth_method, user_agent, ip, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [sessionId, params.userId, params.authMethod, userAgent, ip, expiresAt]
  );
  await dbQuery(`UPDATE users SET last_login_at = now(), updated_at = now() WHERE id = $1`, [params.userId]);

  const token = await new SignJWT({
    role: params.role,
    method: params.authMethod,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(params.userId)
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionSecret());

  return { token, sessionId, expiresAt };
}

export async function verifyUserSessionToken(token?: string): Promise<{ userId: string; sessionId: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), { algorithms: ["HS256"] });
    if (!payload.sub || !payload.jti) return null;
    return { userId: payload.sub, sessionId: payload.jti };
  } catch {
    return null;
  }
}

export async function getAuthenticatedUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE)?.value;
  if (!token) return null;

  const parsed = await verifyUserSessionToken(token);
  if (!parsed || !isDatabaseConfigured()) return null;

  try {
    const res = await dbQuery<DbUserRow>(
      `SELECT u.id, u.username, u.name, u.email, u.email_verified, u.phone, u.phone_verified,
              u.password_hash, u.avatar_url, u.role, u.status, u.last_login_at, u.created_at
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = $1 AND s.user_id = $2 AND s.revoked_at IS NULL AND s.expires_at > now() AND u.status = 'active'
       LIMIT 1`,
      [parsed.sessionId, parsed.userId]
    );
    const row = res.rows[0];
    if (!row) return null;
    const oauthRes = await dbQuery<{ provider: string }>(
      `SELECT provider FROM oauth_accounts WHERE user_id = $1`,
      [row.id]
    );
    return sanitizeUser(
      row,
      oauthRes.rows.map((item) => item.provider)
    );
  } catch {
    return null;
  }
}

export async function revokeSessionByToken(token?: string): Promise<void> {
  const parsed = await verifyUserSessionToken(token);
  if (!parsed || !isDatabaseConfigured()) return;
  try {
    await dbQuery(`UPDATE user_sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`, [parsed.sessionId]);
  } catch {
    // ignore revocation errors on logout
  }
}

export type OAuthStatePayload = {
  state: string;
  codeVerifier: string;
  next: string;
  origin: string;
};

export function createPkceChallenge(codeVerifier: string): string {
  return createHash("sha256").update(codeVerifier).digest("base64url");
}

export async function signOAuthState(payload: OAuthStatePayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getSessionSecret());
}

export async function verifyOAuthState(token?: string): Promise<OAuthStatePayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), { algorithms: ["HS256"] });
    if (
      typeof payload.state === "string" &&
      typeof payload.codeVerifier === "string" &&
      typeof payload.next === "string" &&
      typeof payload.origin === "string"
    ) {
      return {
        state: payload.state,
        codeVerifier: payload.codeVerifier,
        next: safeRedirectPath(payload.next),
        origin: payload.origin,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function safeRedirectPath(nextPath?: string | null): string {
  if (!nextPath) return "/";
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) return "/";
  return trimmed;
}

export function resolveRequestOrigin(request: Request): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}
