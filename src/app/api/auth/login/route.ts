import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError, dbQuery } from "@/lib/db";
import {
  USER_COOKIE,
  checkRateLimit,
  clearRateLimit,
  createUserSession,
  getClientIp,
  getUserByIdWithMethods,
  incrementRateLimit,
  normalizeUsername,
  userCookieOptions,
  verifyPassword,
} from "@/lib/userAuth";

export const runtime = "nodejs";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      identifier?: unknown;
      username?: unknown;
      password?: unknown;
    } | null;

    const rawIdentifier =
      typeof body?.identifier === "string"
        ? body.identifier
        : typeof body?.username === "string"
          ? body.username
          : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!rawIdentifier.trim() || !password || rawIdentifier.length > 120 || password.length > 200) {
      return NextResponse.json({ message: "نام کاربری و رمز عبور را وارد کنید" }, { status: 400 });
    }

    const identifier = normalizeUsername(rawIdentifier);
    const ip = getClientIp(request);
    const ipKey = `login:ip:${ip}`;
    const idKey = `login:id:${ip}:${identifier}`;

    const [ipLimit, idLimit] = await Promise.all([
      checkRateLimit(ipKey, LOGIN_MAX_ATTEMPTS * 2),
      checkRateLimit(idKey, LOGIN_MAX_ATTEMPTS),
    ]);
    if (!ipLimit.allowed || !idLimit.allowed) {
      const wait = Math.max(ipLimit.retryAfterSeconds, idLimit.retryAfterSeconds);
      return NextResponse.json(
        { message: `تلاش‌های ناموفق بیش از حد است؛ ${wait} ثانیه دیگر دوباره امتحان کنید` },
        { status: 429 }
      );
    }

    const res = await dbQuery<{
      id: string;
      password_hash: string | null;
      role: string;
      status: string;
    }>(
      `SELECT id, password_hash, role, status
       FROM users
       WHERE LOWER(username) = $1 OR LOWER(email) = $1
       LIMIT 1`,
      [identifier]
    );
    const row = res.rows[0];
    const valid = await verifyPassword(password, row?.password_hash);

    if (!row || !valid) {
      await Promise.all([
        incrementRateLimit(ipKey, LOGIN_WINDOW_MS),
        incrementRateLimit(idKey, LOGIN_WINDOW_MS),
      ]);
      return NextResponse.json({ message: "نام کاربری یا رمز عبور نادرست است" }, { status: 401 });
    }

    if (row.status !== "active") {
      return NextResponse.json({ message: "این حساب کاربری غیرفعال شده است" }, { status: 403 });
    }

    await clearRateLimit(idKey);
    const session = await createUserSession({
      userId: row.id,
      role: row.role,
      authMethod: "password",
      request,
    });
    const user = await getUserByIdWithMethods(row.id);

    const response = NextResponse.json({ authenticated: true, user });
    response.cookies.set(USER_COOKIE, session.token, userCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    console.error("Login error:", error);
    return NextResponse.json({ message: "ورود انجام نشد؛ لطفاً دوباره تلاش کنید" }, { status: 500 });
  }
}
