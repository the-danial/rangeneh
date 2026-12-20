export type PhoneOtpMode = "sms" | "demo" | "unconfigured";

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function getPhoneOtpMode(): PhoneOtpMode {
  if (
    process.env.KAVENEGAR_API_KEY ||
    (process.env.SMSIR_API_KEY && process.env.SMSIR_TEMPLATE_ID) ||
    process.env.SMS_WEBHOOK_URL
  ) {
    return "sms";
  }
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_OTP === "true") {
    return "demo";
  }
  return "unconfigured";
}

export async function sendOtpSms(
  phone: string,
  code: string
): Promise<{ delivery: "sms" | "demo" }> {
  const mode = getPhoneOtpMode();
  if (mode === "unconfigured") {
    throw new Error("سرویس پیامک هنوز روی سرور پیکربندی نشده است");
  }

  if (mode === "demo") {
    return { delivery: "demo" };
  }

  if (process.env.KAVENEGAR_API_KEY) {
    const apiKey = encodeURIComponent(process.env.KAVENEGAR_API_KEY);
    if (process.env.KAVENEGAR_TEMPLATE) {
      const url = new URL(`https://api.kavenegar.com/v1/${apiKey}/verify/lookup.json`);
      url.searchParams.set("receptor", phone);
      url.searchParams.set("token", code);
      url.searchParams.set("template", process.env.KAVENEGAR_TEMPLATE);
      const res = await fetch(url.toString(), { method: "GET", cache: "no-store" });
      if (!res.ok) throw new Error(`Kavenegar lookup failed with status ${res.status}`);
      return { delivery: "sms" };
    }

    const body = new URLSearchParams({
      receptor: phone,
      message: `کد تایید ورود شما به رنگنه: ${code}`,
    });
    if (process.env.KAVENEGAR_SENDER) body.set("sender", process.env.KAVENEGAR_SENDER);
    const res = await fetch(`https://api.kavenegar.com/v1/${apiKey}/sms/send.json`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Kavenegar send failed with status ${res.status}`);
    return { delivery: "sms" };
  }

  if (process.env.SMSIR_API_KEY && process.env.SMSIR_TEMPLATE_ID) {
    const res = await fetch("https://api.sms.ir/v1/send/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.SMSIR_API_KEY,
      },
      body: JSON.stringify({
        mobile: phone,
        templateId: Number(process.env.SMSIR_TEMPLATE_ID),
        parameters: [{ name: "CODE", value: code }],
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`SMS.ir verify failed with status ${res.status}`);
    return { delivery: "sms" };
  }

  if (process.env.SMS_WEBHOOK_URL) {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (process.env.SMS_WEBHOOK_TOKEN) {
      headers.Authorization = `Bearer ${process.env.SMS_WEBHOOK_TOKEN}`;
    }
    const res = await fetch(process.env.SMS_WEBHOOK_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        phone,
        code,
        message: `کد تایید ورود شما به رنگنه: ${code}`,
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`SMS webhook failed with status ${res.status}`);
    return { delivery: "sms" };
  }

  throw new Error("پیکربندی سرویس پیامک کامل نیست");
}
