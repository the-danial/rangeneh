import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError, dbQuery } from "@/lib/db";
import {
  getAuthenticatedUser,
  getUserByIdWithMethods,
  isValidEmail,
  normalizeEmail,
  normalizeIranPhone,
  validateUsername,
} from "@/lib/userAuth";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json({ message: "ابتدا وارد حساب کاربری شوید" }, { status: 401 });
    }
    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      username?: unknown;
      email?: unknown;
      phone?: unknown;
    } | null;
    if (!body) {
      return NextResponse.json({ message: "اطلاعات پروفایل ناقص است" }, { status: 400 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : authUser.name;
    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ message: "نام نمایشی باید بین ۲ تا ۸۰ کاراکتر باشد" }, { status: 400 });
    }

    let username = authUser.username;
    if (typeof body.username === "string") {
      const next = body.username.trim();
      if (!next) {
        username = null;
      } else {
        const checked = validateUsername(next);
        if (!checked.valid) {
          return NextResponse.json({ message: checked.error || "نام کاربری معتبر نیست" }, { status: 400 });
        }
        username = checked.username;
      }
    }

    let email = authUser.email;
    let emailVerified = authUser.emailVerified;
    if (typeof body.email === "string") {
      const next = body.email.trim() ? normalizeEmail(body.email) : "";
      if (next && !isValidEmail(next)) {
        return NextResponse.json({ message: "ایمیل درست به نظر نمی‌رسد" }, { status: 400 });
      }
      if (next !== (authUser.email ?? "")) emailVerified = false;
      email = next || null;
    }

    let phone = authUser.phone;
    let phoneVerified = authUser.phoneVerified;
    if (typeof body.phone === "string") {
      const trimmed = body.phone.trim();
      if (!trimmed) {
        phone = null;
        phoneVerified = false;
      } else {
        const next = normalizeIranPhone(trimmed);
        if (!next) {
          return NextResponse.json({ message: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد" }, { status: 400 });
        }
        if (next !== authUser.phone) phoneVerified = false;
        phone = next;
      }
    }

    if (!username && !email && !phone) {
      return NextResponse.json({ message: "حداقل یکی از نام کاربری، ایمیل یا شماره موبایل باید بماند" }, { status: 400 });
    }

    await dbQuery(
      `UPDATE users
       SET name = $1, username = $2, email = $3, email_verified = $4, phone = $5, phone_verified = $6, updated_at = now()
       WHERE id = $7`,
      [name, username, email, emailVerified, phone, phoneVerified, authUser.id]
    );
    const user = await getUserByIdWithMethods(authUser.id);
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    if (code === "23505") {
      return NextResponse.json({ message: "این نام کاربری، ایمیل یا شماره قبلاً ثبت شده است" }, { status: 409 });
    }
    return NextResponse.json({ message: "بروزرسانی پروفایل انجام نشد" }, { status: 500 });
  }
}
