import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "crypto";

export const ADMIN_COOKIE = "rangeneh_admin_session";
const SESSION_DURATION = 60 * 60 * 8;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (value) return new TextEncoder().encode(value);
  if (process.env.NODE_ENV === "production") throw new Error("ADMIN_SESSION_SECRET is required in production");
  return new TextEncoder().encode("rangeneh-development-only-session-secret");
}

export function validAdminCredentials(username: string, password: string) {
  const expectedUser = process.env.ADMIN_USERNAME ?? "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? (process.env.NODE_ENV === "production" ? "" : "rangeneh2024");
  if (!expectedPassword) return false;
  const userMatches = username === expectedUser;
  const given = Buffer.from(password);
  const expected = Buffer.from(expectedPassword);
  const passwordMatches = given.length === expected.length && timingSafeEqual(given, expected);
  return userMatches && passwordMatches;
}

export async function createAdminSession() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("rangeneh-admin")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(secret());
}

export async function verifyAdminSession(token?: string) {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.sub === "rangeneh-admin" && payload.role === "admin";
  } catch {
    return false;
  }
}

export const adminCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DURATION,
};
