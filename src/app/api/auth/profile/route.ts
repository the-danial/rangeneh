import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError, dbQuery } from "@/lib/db";
import { getAuthenticatedUser, getUserByIdWithMethods } from "@/lib/userAuth";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json({ message: "ابتدا وارد حساب کاربری شوید" }, { status: 401 });
    }
    const body = (await request.json().catch(() => null)) as { name?: unknown } | null;
    if (typeof body?.name !== "string" || body.name.trim().length < 2 || body.name.trim().length > 80) {
      return NextResponse.json({ message: "نام نمایشی باید بین ۲ تا ۸۰ کاراکتر باشد" }, { status: 400 });
    }
    await dbQuery(`UPDATE users SET name = $1, updated_at = now() WHERE id = $2`, [
      body.name.trim(),
      authUser.id,
    ]);
    const user = await getUserByIdWithMethods(authUser.id);
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ message: error.message }, { status: 503 });
    }
    return NextResponse.json({ message: "بروزرسانی پروفایل انجام نشد" }, { status: 500 });
  }
}
