import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getPhoneOtpMode, isGoogleOAuthConfigured } from "@/lib/sms";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    {
      googleEnabled: isGoogleOAuthConfigured(),
      phoneOtpMode: getPhoneOtpMode(),
      passwordEnabled: true,
      databaseConfigured: isDatabaseConfigured(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
