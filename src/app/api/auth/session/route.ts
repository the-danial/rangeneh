import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/userAuth";

export const runtime = "nodejs";

export async function GET() {
  const user = await getAuthenticatedUser();
  return NextResponse.json(
    { authenticated: Boolean(user), user },
    { headers: { "Cache-Control": "no-store" } }
  );
}
