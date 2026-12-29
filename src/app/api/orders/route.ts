import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/userAuth";
import { insertOrderForUser, isValidOrderPayload, listOrdersForUser } from "@/lib/orders";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ message: "ابتدا وارد حساب کاربری شوید" }, { status: 401 });
    }
    const orders = await listOrdersForUser(user.id);
    return NextResponse.json({ orders });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    return NextResponse.json({ message: "خواندن سفارش‌ها انجام نشد" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ message: "برای ذخیره سفارش در حساب، ابتدا وارد شو" }, { status: 401 });
    }
    const body = await request.json().catch(() => null);
    if (!isValidOrderPayload(body)) {
      return NextResponse.json({ message: "اطلاعات سفارش کامل نیست" }, { status: 400 });
    }
    const order = await insertOrderForUser(user.id, body);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    if (code === "23505") {
      return NextResponse.json({ message: "این سفارش قبلاً ثبت شده است" }, { status: 409 });
    }
    return NextResponse.json({ message: "ثبت سفارش انجام نشد" }, { status: 500 });
  }
}
