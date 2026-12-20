import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { DatabaseNotConfiguredError, dbQuery, withTransaction } from "@/lib/db";
import {
  USER_COOKIE,
  checkRateLimit,
  createUserSession,
  getClientIp,
  getUserByIdWithMethods,
  hashPassword,
  incrementRateLimit,
  isValidEmail,
  normalizeEmail,
  normalizeIranPhone,
  userCookieOptions,
  validatePasswordStrength,
  validateUsername,
} from "@/lib/userAuth";

export const runtime = "nodejs";

const REGISTER_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_MAX_PER_IP = 12;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `register:ip:${ip}`;
    const limit = await checkRateLimit(rateKey, REGISTER_MAX_PER_IP);
    if (!limit.allowed) {
      return NextResponse.json(
        { message: `تعداد درخواست‌های ثبت‌نام بیش از حد است؛ لطفاً ${limit.retryAfterSeconds} ثانیه دیگر تلاش کنید` },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      username?: unknown;
      password?: unknown;
      email?: unknown;
      phone?: unknown;
    } | null;

    if (
      !body ||
      typeof body.username !== "string" ||
      typeof body.password !== "string" ||
      body.username.length > 80 ||
      body.password.length > 200
    ) {
      return NextResponse.json({ message: "اطلاعات ثبت‌نام معتبر نیست" }, { status: 400 });
    }

    const usernameCheck = validateUsername(body.username);
    if (!usernameCheck.valid) {
      return NextResponse.json({ message: usernameCheck.error }, { status: 400 });
    }

    const passwordError = validatePasswordStrength(body.password);
    if (passwordError) {
      return NextResponse.json({ message: passwordError }, { status: 400 });
    }

    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    const name = rawName.length >= 2 ? rawName.slice(0, 80) : usernameCheck.username;

    let email: string | null = null;
    if (typeof body.email === "string" && body.email.trim()) {
      const normalized = normalizeEmail(body.email);
      if (!isValidEmail(normalized)) {
        return NextResponse.json({ message: "فرمت ایمیل واردشده معتبر نیست" }, { status: 400 });
      }
      email = normalized;
    }

    let phone: string | null = null;
    if (typeof body.phone === "string" && body.phone.trim()) {
      const normalizedPhone = normalizeIranPhone(body.phone);
      if (!normalizedPhone) {
        return NextResponse.json({ message: "شماره موبایل معتبر نیست (مثال: 09123456789)" }, { status: 400 });
      }
      phone = normalizedPhone;
    }

    await incrementRateLimit(rateKey, REGISTER_WINDOW_MS);

    const existing = await dbQuery<{ username: string | null; email: string | null; phone: string | null }>(
      `SELECT username, email, phone FROM users
       WHERE LOWER(username) = $1
          OR ($2::text IS NOT NULL AND LOWER(email) = $2)
          OR ($3::text IS NOT NULL AND phone = $3)
       LIMIT 1`,
      [usernameCheck.username, email, phone]
    );
    if (existing.rows[0]) {
      const row = existing.rows[0];
      if (row.username?.toLowerCase() === usernameCheck.username) {
        return NextResponse.json({ message: "این نام کاربری قبلاً ثبت شده است" }, { status: 409 });
      }
      if (email && row.email?.toLowerCase() === email) {
        return NextResponse.json({ message: "این ایمیل قبلاً در رنگنه ثبت شده است" }, { status: 409 });
      }
      return NextResponse.json({ message: "این شماره موبایل قبلاً ثبت شده است" }, { status: 409 });
    }

    const userId = randomUUID();
    const passwordHash = await hashPassword(body.password);

    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO users (id, username, email, email_verified, phone, phone_verified, password_hash, name, role, status)
         VALUES ($1, $2, $3, false, $4, false, $5, $6, 'customer', 'active')`,
        [userId, usernameCheck.username, email, phone, passwordHash, name]
      );
    });

    const session = await createUserSession({
      userId,
      role: "customer",
      authMethod: "password",
      request,
    });
    const user = await getUserByIdWithMethods(userId);

    const response = NextResponse.json({ authenticated: true, user }, { status: 201 });
    response.cookies.set(USER_COOKIE, session.token, userCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    const pgError = error as { code?: string; constraint?: string } | null;
    if (pgError?.code === "23505") {
      if (pgError.constraint?.includes("email")) {
        return NextResponse.json({ message: "این ایمیل قبلاً ثبت شده است" }, { status: 409 });
      }
      if (pgError.constraint?.includes("phone")) {
        return NextResponse.json({ message: "این شماره موبایل قبلاً ثبت شده است" }, { status: 409 });
      }
      return NextResponse.json({ message: "این نام کاربری قبلاً ثبت شده است" }, { status: 409 });
    }
    console.error("Register error:", error);
    return NextResponse.json({ message: "خطا در ایجاد حساب کاربری؛ لطفاً دوباره تلاش کنید" }, { status: 500 });
  }
}
