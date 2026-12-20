import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { USER_COOKIE, revokeSessionByToken, userCookieOptions } from "@/lib/userAuth";

export const runtime = "nodejs";

export async function POST() {
  const cookieStore = await cookies();
  await revokeSessionByToken(cookieStore.get(USER_COOKIE)?.value);
  const response = NextResponse.json({ authenticated: false, user: null });
  response.cookies.set(USER_COOKIE, "", userCookieOptions(0));
  return response;
}
