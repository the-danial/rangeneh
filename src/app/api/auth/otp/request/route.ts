import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { DatabaseNotConfiguredError, dbQuery } from "@/lib/db";
import { getPhoneOtpMode, sendOtpSms } from "@/lib/sms";
import {
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  checkRateLimit,
  generateOtpCode,
  getClientIp,
  hashOtpCode,
  incrementRateLimit,
  normalizeIranPhone,
} from "@/lib/userAuth";

export const runtime = "nodejs";

const OTP_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  let createdOtpId: string | null = null;
  try {
    const mode = getPhoneOtpMode();
    if (mode === "unconfigured") {
      return NextResponse.json(
        { message: "ارسال پیامک هنوز روی سرور پیکربندی نشده است" },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => null)) as { phone?: unknown } | null;
    if (!body || typeof body.phone !== "string") {
      return NextResponse.json({ message: "شماره موبایل را وارد کنید" }, { status: 400 });
    }

    const phone = normalizeIranPhone(body.phone);
    if (!phone) {
      return NextResponse.json(
        { message: "شماره موبایل معتبر نیست (مثال: 09123456789)" },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const phoneKey = `otp:req:phone:${phone}`;
    const ipKey = `otp:req:ip:${ip}`;
    const [phoneLimit, ipLimit] = await Promise.all([
      checkRateLimit(phoneKey, 5),
      checkRateLimit(ipKey, 15),
    ]);

    if (!phoneLimit.allowed || !ipLimit.allowed) {
      const wait = Math.max(phoneLimit.retryAfterSeconds, ipLimit.retryAfterSeconds);
      return NextResponse.json(
        { message: `درخواست کد تایید بیش از حد مجاز است؛ ${wait} ثانیه دیگر تلاش کنید`, retryAfterSeconds: wait },
        { status: 429 }
      );
    }

    const recent = await dbQuery<{ created_at: Date | string }>(
      `SELECT created_at FROM phone_otps
       WHERE phone = $1 AND consumed_at IS NULL
       ORDER BY created_at DESC LIMIT 1`,
      [phone]
    );
    if (recent.rows[0]) {
      const elapsedSec = Math.floor((Date.now() - new Date(recent.rows[0].created_at).getTime()) / 1000);
      if (elapsedSec < OTP_RESEND_COOLDOWN_SECONDS) {
        const retryAfterSeconds = OTP_RESEND_COOLDOWN_SECONDS - elapsedSec;
        return NextResponse.json(
          {
            message: `لطفاً ${retryAfterSeconds} ثانیه صبر کنید و دوباره کد بگیرید`,
            retryAfterSeconds,
          },
          { status: 429 }
        );
      }
    }

    const code = generateOtpCode();
    const codeHash = hashOtpCode(phone, code);
    const otpId = randomUUID();
    const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

    await dbQuery(
      `UPDATE phone_otps SET consumed_at = now() WHERE phone = $1 AND consumed_at IS NULL`,
      [phone]
    );
    await dbQuery(
      `INSERT INTO phone_otps (id, phone, code_hash, purpose, expires_at, ip)
       VALUES ($1, $2, $3, 'login', $4, $5)`,
      [otpId, phone, codeHash, expiresAt, ip]
    );
    createdOtpId = otpId;

    const smsResult = await sendOtpSms(phone, code);

    await Promise.all([
      incrementRateLimit(phoneKey, OTP_WINDOW_MS),
      incrementRateLimit(ipKey, OTP_WINDOW_MS),
    ]);

    return NextResponse.json({
      ok: true,
      phone,
      delivery: smsResult.delivery,
      expiresInSeconds: OTP_TTL_SECONDS,
      retryAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      ...(smsResult.delivery === "demo" ? { devCode: code } : {}),
    });
  } catch (error) {
    if (createdOtpId) {
      await dbQuery(`DELETE FROM phone_otps WHERE id = $1`, [createdOtpId]).catch(() => undefined);
    }
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    console.error("OTP request error:", error);
    return NextResponse.json(
      { message: "ارسال کد تایید انجام نشد؛ کمی بعد دوباره تلاش کنید" },
      { status: 502 }
    );
  }
}
