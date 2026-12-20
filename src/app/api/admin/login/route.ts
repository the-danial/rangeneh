import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminCookieOptions, createAdminSession, validAdminCredentials } from "@/lib/adminAuth";

export const runtime = "nodejs";

const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.resetAt > now && record.count >= 8) {
    return NextResponse.json({ message: "تلاش‌های ورود بیش از حد است؛ کمی بعد دوباره تلاش کنید" }, { status: 429 });
  }
  if (!record || record.resetAt <= now) attempts.set(ip, { count: 0, resetAt: now + 15 * 60 * 1000 });

  try {
    const body = await request.json() as { username?: unknown; password?: unknown };
    if (typeof body.username !== "string" || typeof body.password !== "string" || body.username.length > 80 || body.password.length > 200) {
      return NextResponse.json({ message: "اطلاعات ورود معتبر نیست" }, { status: 400 });
    }
    if (!validAdminCredentials(body.username.trim(), body.password)) {
      const current = attempts.get(ip)!;
      attempts.set(ip, { ...current, count: current.count + 1 });
      return NextResponse.json({ message: "نام کاربری یا رمز عبور نادرست است" }, { status: 401 });
    }
    attempts.delete(ip);
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(ADMIN_COOKIE, await createAdminSession(), adminCookieOptions);
    return response;
  } catch {
    return NextResponse.json({ message: "ورود انجام نشد؛ تنظیمات سرور را بررسی کنید" }, { status: 500 });
  }
}
