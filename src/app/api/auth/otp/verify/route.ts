import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { DatabaseNotConfiguredError, withTransaction } from "@/lib/db";
import {
  OTP_MAX_ATTEMPTS,
  USER_COOKIE,
  createUserSession,
  getUserByIdWithMethods,
  normalizeIranPhone,
  toAsciiDigits,
  userCookieOptions,
  verifyOtpHash,
} from "@/lib/userAuth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      phone?: unknown;
      code?: unknown;
      name?: unknown;
    } | null;

    if (!body || typeof body.phone !== "string" || typeof body.code !== "string") {
      return NextResponse.json({ message: "شماره موبایل و کد تایید را وارد کنید" }, { status: 400 });
    }

    const phone = normalizeIranPhone(body.phone);
    if (!phone) {
      return NextResponse.json({ message: "شماره موبایل معتبر نیست" }, { status: 400 });
    }

    const code = toAsciiDigits(body.code).replace(/\D/g, "");
    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json({ message: "کد تایید باید ۶ رقم باشد" }, { status: 400 });
    }

    const optionalName =
      typeof body.name === "string" && body.name.trim().length >= 2
        ? body.name.trim().slice(0, 80)
        : null;

    const outcome = await withTransaction(async (client) => {
      const otpRes = await client.query<{
        id: string;
        code_hash: string;
        attempts: number;
        expires_at: Date | string;
      }>(
        `SELECT id, code_hash, attempts, expires_at
         FROM phone_otps
         WHERE phone = $1 AND consumed_at IS NULL
         ORDER BY created_at DESC
         LIMIT 1
         FOR UPDATE`,
        [phone]
      );

      const otp = otpRes.rows[0];
      if (!otp) {
        return {
          status: 400 as const,
          message: "کد تایید فعالی پیدا نشد؛ دوباره کد بگیرید",
        };
      }

      if (new Date(otp.expires_at) <= new Date()) {
        await client.query(`UPDATE phone_otps SET consumed_at = now() WHERE id = $1`, [otp.id]);
        return {
          status: 400 as const,
          message: "کد تایید منقضی شده است؛ لطفاً کد جدید بگیرید",
        };
      }

      if (otp.attempts >= OTP_MAX_ATTEMPTS) {
        await client.query(`UPDATE phone_otps SET consumed_at = now() WHERE id = $1`, [otp.id]);
        return {
          status: 429 as const,
          message: "تعداد تلاش‌های اشتباه بیش از حد بود؛ کد جدید دریافت کنید",
        };
      }

      if (!verifyOtpHash(phone, code, otp.code_hash)) {
        const nextAttempts = otp.attempts + 1;
        await client.query(
          `UPDATE phone_otps
           SET attempts = $2,
               consumed_at = CASE WHEN $2 >= $3 THEN now() ELSE NULL END
           WHERE id = $1`,
          [otp.id, nextAttempts, OTP_MAX_ATTEMPTS]
        );
        const remaining = OTP_MAX_ATTEMPTS - nextAttempts;
        return {
          status: 401 as const,
          message:
            remaining > 0
              ? `کد تایید نادرست است (${remaining.toLocaleString("fa-IR")} تلاش باقی‌مانده)`
              : "تعداد تلاش‌های اشتباه بیش از حد بود؛ لطفاً کد جدید بگیرید",
        };
      }

      await client.query(`UPDATE phone_otps SET consumed_at = now() WHERE id = $1`, [otp.id]);

      const userRes = await client.query<{
        id: string;
        role: string;
        status: string;
        name: string;
      }>(`SELECT id, role, status, name FROM users WHERE phone = $1 LIMIT 1 FOR UPDATE`, [phone]);

      const existing = userRes.rows[0];
      if (existing) {
        if (existing.status !== "active") {
          return { status: 403 as const, message: "این حساب کاربری غیرفعال شده است" };
        }
        const nextName =
          optionalName && existing.name.startsWith("کاربر ") ? optionalName : existing.name;
        await client.query(
          `UPDATE users SET phone_verified = true, name = $2, updated_at = now() WHERE id = $1`,
          [existing.id, nextName]
        );
        return {
          status: 200 as const,
          userId: existing.id,
          role: existing.role,
          isNewUser: false,
        };
      }

      const newUserId = randomUUID();
      const displayName = optionalName ?? `کاربر ${phone.slice(-4)}`;
      await client.query(
        `INSERT INTO users (id, phone, phone_verified, name, role, status)
         VALUES ($1, $2, true, $3, 'customer', 'active')`,
        [newUserId, phone, displayName]
      );

      return {
        status: 200 as const,
        userId: newUserId,
        role: "customer",
        isNewUser: true,
      };
    });

    if (outcome.status !== 200) {
      return NextResponse.json({ message: outcome.message }, { status: outcome.status });
    }

    const session = await createUserSession({
      userId: outcome.userId,
      role: outcome.role,
      authMethod: "phone",
      request,
    });
    const user = await getUserByIdWithMethods(outcome.userId);

    const response = NextResponse.json({
      authenticated: true,
      isNewUser: outcome.isNewUser,
      user,
    });
    response.cookies.set(USER_COOKIE, session.token, userCookieOptions());
    return response;
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    console.error("OTP verify error:", error);
    return NextResponse.json({ message: "تایید کد انجام نشد؛ دوباره تلاش کنید" }, { status: 500 });
  }
}
