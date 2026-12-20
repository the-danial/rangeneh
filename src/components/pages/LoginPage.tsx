"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  UserPlus,
} from "lucide-react";
import Logo from "@/components/Logo";
import Toast from "@/components/Toast";
import { Tabs, TabContent } from "@/components/ui/Tabs";
import { mapAuthUserToStoreUser, type ApiAuthUser } from "@/components/Providers";
import { useStore } from "@/store/useStore";
import type { PhoneOtpMode } from "@/lib/sms";

interface LoginPageProps {
  initialUser: ApiAuthUser | null;
  googleEnabled: boolean;
  phoneOtpMode: PhoneOtpMode;
  databaseConfigured: boolean;
  nextPath: string;
  oauthError: string | null;
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_cancelled: "ورود با گوگل لغو شد؛ هر وقت آماده بودی دوباره امتحان کن.",
  google_not_configured: "ورود با گوگل هنوز روی سرور تنظیم نشده است (کلیدهای Google OAuth لازم است).",
  oauth_state_invalid: "نشست موقت ورود با گوگل منقضی شد؛ لطفاً دوباره روی دکمه گوگل بزن.",
  google_email_unverified: "ایمیل حساب گوگل شما تایید شده نیست.",
  google_token_failed: "دریافت اطلاعات از گوگل با خطا روبه‌رو شد؛ دوباره تلاش کن.",
  account_suspended: "این حساب کاربری غیرفعال شده است.",
  database_not_configured: "اتصال پایگاه داده روی سرور تنظیم نشده است.",
  google_failed: "ورود با گوگل انجام نشد؛ لطفاً کمی بعد دوباره تلاش کن.",
};

function toAsciiDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

function normalizePhoneClient(raw: string): string | null {
  const digits = toAsciiDigits(raw).replace(/\D/g, "");
  if (/^09\d{9}$/.test(digits)) return digits;
  if (/^989\d{9}$/.test(digits)) return `0${digits.slice(2)}`;
  if (/^00989\d{9}$/.test(digits)) return `0${digits.slice(4)}`;
  if (/^9\d{9}$/.test(digits)) return `0${digits}`;
  return null;
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const METHOD_LABELS: Record<string, string> = {
  google: "گوگل",
  phone: "شماره موبایل",
  password: "نام کاربری و رمز",
};

export default function LoginPage({
  initialUser,
  googleEnabled,
  phoneOtpMode,
  databaseConfigured,
  nextPath,
  oauthError,
}: LoginPageProps) {
  const router = useRouter();
  const setUser = useStore((s) => s.setUser);
  const setHasSeenLanding = useStore((s) => s.setHasSeenLanding);
  const showToast = useStore((s) => s.showToast);

  const [signedInUser, setSignedInUser] = useState<ApiAuthUser | null>(initialUser);
  const [activeTab, setActiveTab] = useState<"phone" | "password">("phone");
  const [passwordMode, setPasswordMode] = useState<"signin" | "signup">("signin");

  const [error, setError] = useState<string>(
    oauthError ? OAUTH_ERROR_MESSAGES[oauthError] ?? OAUTH_ERROR_MESSAGES.google_failed : ""
  );
  const [infoNote, setInfoNote] = useState("");
  const [loading, setLoading] = useState(false);

  // Phone OTP state
  const [phoneStep, setPhoneStep] = useState<"phone" | "code">("phone");
  const [phoneInput, setPhoneInput] = useState("");
  const [normalizedPhone, setNormalizedPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpDisplayName, setOtpDisplayName] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  // Username + Password state
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [regName, setRegName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  useEffect(() => {
    if (initialUser) {
      setUser(mapAuthUserToStoreUser(initialUser));
    }
  }, [initialUser, setUser]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const completeSignIn = (authUser: ApiAuthUser, welcomeMessage: string) => {
    setSignedInUser(authUser);
    setUser(mapAuthUserToStoreUser(authUser));
    setHasSeenLanding(true);
    showToast(welcomeMessage, "success");
    router.push(nextPath || "/");
    router.refresh();
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setSignedInUser(null);
      setUser(null);
      showToast("از حسابت خارج شدی", "info");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = () => {
    setError("");
    setInfoNote("");
    if (!googleEnabled) {
      setError("ورود با گوگل هنوز روی سرور تنظیم نشده است. برای فعال‌سازی باید GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET در تنظیمات سرور ثبت شوند.");
      return;
    }
    window.location.assign(`/api/auth/google?next=${encodeURIComponent(nextPath || "/")}`);
  };

  const handleRequestOtp = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (loading) return;
    setError("");
    setInfoNote("");
    const canonical = normalizePhoneClient(phoneInput);
    if (!canonical) {
      setError("شماره موبایل را درست وارد کن (مثلاً 09123456789)");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: canonical }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        phone?: string;
        delivery?: "sms" | "demo";
        devCode?: string;
        retryAfterSeconds?: number;
        message?: string;
      };
      if (!res.ok) {
        if (data.retryAfterSeconds) setResendSeconds(data.retryAfterSeconds);
        setError(data.message || "ارسال کد تایید انجام نشد");
        return;
      }
      setNormalizedPhone(data.phone || canonical);
      setPhoneStep("code");
      setOtpCode("");
      setDevCode(data.devCode ?? null);
      setResendSeconds(data.retryAfterSeconds ?? 60);
      setInfoNote(
        data.delivery === "demo"
          ? "حالت آزمایشی فعاله؛ کد تایید پایین کادر نمایش داده شده."
          : `کد تایید ۶ رقمی به شماره ${data.phone || canonical} پیامک شد.`
      );
    } catch {
      setError("خطا در ارتباط با سرور؛ اینترنت را بررسی کن");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    const cleanCode = toAsciiDigits(otpCode).replace(/\D/g, "");
    if (!/^\d{6}$/.test(cleanCode)) {
      setError("کد تایید ۶ رقمی را کامل وارد کن");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizedPhone,
          code: cleanCode,
          name: otpDisplayName.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        isNewUser?: boolean;
        user?: ApiAuthUser;
        message?: string;
      };
      if (!res.ok || !data.authenticated || !data.user) {
        setError(data.message || "کد تایید نادرست یا منقضی است");
        return;
      }
      completeSignIn(
        data.user,
        data.isNewUser ? `خوش اومدی ${data.user.name}؛ حسابت ساخته شد` : `خوش اومدی ${data.user.name}`
      );
    } catch {
      setError("تایید کد انجام نشد؛ دوباره تلاش کن");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setInfoNote("");
    if (!identifier.trim() || !loginPassword) {
      setError("نام کاربری (یا ایمیل) و رمز عبور را وارد کن");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password: loginPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        user?: ApiAuthUser;
        message?: string;
      };
      if (!res.ok || !data.authenticated || !data.user) {
        setError(data.message || "نام کاربری یا رمز عبور نادرست است");
        return;
      }
      completeSignIn(data.user, `خوش برگشتی ${data.user.name}`);
    } catch {
      setError("ارتباط با سرور برقرار نشد");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setInfoNote("");
    if (regName.trim().length < 2) {
      setError("اسم و فامیلیت باید حداقل ۲ حرف باشه");
      return;
    }
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._]{1,28}[a-zA-Z0-9]$/.test(regUsername.trim())) {
      setError("نام کاربری باید ۳ تا ۳۰ کاراکتر انگلیسی (حروف، عدد، نقطه یا _) باشه");
      return;
    }
    if (regPassword.length < 8 || !/[A-Za-z\u0600-\u06FF]/.test(regPassword) || !/[\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(regPassword)) {
      setError("رمز عبور باید حداقل ۸ کاراکتر و شامل حرف و عدد یا نماد باشه");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError("رمز عبور و تکرار آن یکسان نیستند");
      return;
    }
    if (regPhone.trim() && !normalizePhoneClient(regPhone)) {
      setError("شماره موبایل واردشده معتبر نیست");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          username: regUsername.trim(),
          email: regEmail.trim() || undefined,
          phone: regPhone.trim() || undefined,
          password: regPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        user?: ApiAuthUser;
        message?: string;
      };
      if (!res.ok || !data.authenticated || !data.user) {
        setError(data.message || "ثبت‌نام انجام نشد");
        return;
      }
      completeSignIn(data.user, `حساب رنگنه برای ${data.user.name} ساخته شد`);
    } catch {
      setError("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#faf8f6] text-neutral-900">
      <Toast />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-[#d7b56d]/20 blur-3xl" />

      <div className="site-container relative z-10 flex min-h-dvh flex-col py-6 md:py-10">
        <div className="flex items-center justify-between gap-3">
          <Link
            href={nextPath || "/"}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-neutral-200/80 bg-white/90 px-4 text-xs font-bold text-neutral-700 shadow-sm transition hover:border-primary-300 hover:text-primary-800"
          >
            <ArrowRight size={15} />
            <span>بازگشت به فروشگاه</span>
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <Logo size={36} />
            <span className="text-base font-black text-forest-950">رنگنه</span>
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[460px] py-8">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[2.2rem] border border-white/80 bg-white/95 p-6 shadow-[0_24px_70px_-24px_rgba(21,59,51,0.18)] backdrop-blur-xl sm:p-8"
          >
            <div className="text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-950 shadow-md shadow-forest-950/15">
                <Logo size={34} />
              </div>
              <h1 className="mt-4 text-xl font-black tracking-tight text-forest-950 sm:text-2xl">
                {signedInUser ? "حساب کاربری شما فعاله" : "ورود به رنگنه"}
              </h1>
              <p className="mt-1.5 text-xs leading-6 text-neutral-500">
                {signedInUser
                  ? "می‌تونی با همین حساب خرید کنی یا اگر خواستی خارج بشی."
                  : "با گوگل، شماره موبایل یا نام کاربری وارد حسابت شو"}
              </p>
            </div>

            {!databaseConfigured && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-6 text-amber-900" role="status">
                اتصال پایگاه داده روی این محیط فعال نیست؛ برای ذخیره اطلاعات کاربران باید `NETLIFY_DB_URL` یا `DATABASE_URL` متصل باشد.
              </div>
            )}

            {signedInUser ? (
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-100 bg-sage-50/70 p-4">
                  {signedInUser.avatarUrl ? (
                    <img
                      src={signedInUser.avatarUrl}
                      alt={signedInUser.name}
                      className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-forest-950 text-lg font-black text-white">
                      {signedInUser.name[0] || "ر"}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-black text-forest-950">{signedInUser.name}</p>
                      <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                    </div>
                    {signedInUser.username && (
                      <p className="mt-0.5 truncate text-[11px] text-neutral-500" dir="ltr">
                        @{signedInUser.username}
                      </p>
                    )}
                    {(signedInUser.phone || signedInUser.email) && (
                      <p className="mt-0.5 truncate text-[11px] text-neutral-500" dir="ltr">
                        {signedInUser.phone || signedInUser.email}
                      </p>
                    )}
                  </div>
                </div>

                {signedInUser.authMethods.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {signedInUser.authMethods.map((method) => (
                      <span
                        key={method}
                        className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-bold text-neutral-700"
                      >
                        <ShieldCheck size={12} className="text-emerald-600" />
                        {METHOD_LABELS[method] || method}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
                  <Link
                    href={nextPath || "/"}
                    onClick={() => setHasSeenLanding(true)}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest-950 px-4 text-xs font-black text-white transition hover:bg-sage-800"
                  >
                    <Sparkles size={15} />
                    <span>ورود به فروشگاه</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <LogOut size={15} />
                    <span>خروج از حساب</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                {/* Google OAuth Button */}
                <button
                  type="button"
                  onClick={handleGoogleClick}
                  className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-neutral-200 bg-white px-4 text-xs font-bold text-neutral-800 shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50 active:scale-[0.99]"
                >
                  <GoogleMark />
                  <span>ادامه با حساب گوگل</span>
                  {!googleEnabled && (
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[9px] font-semibold text-neutral-500">
                      نیازمند تنظیم سرور
                    </span>
                  )}
                </button>

                <div className="my-5 flex items-center gap-3 text-[11px] text-neutral-400">
                  <span className="h-px flex-1 bg-neutral-200/80" />
                  <span>یا با یکی از روش‌های زیر</span>
                  <span className="h-px flex-1 bg-neutral-200/80" />
                </div>

                <Tabs
                  value={activeTab}
                  onValueChange={(value) => {
                    setActiveTab(value as "phone" | "password");
                    setError("");
                    setInfoNote("");
                  }}
                  layoutId="login-method-tabs"
                  variant="pill"
                  items={[
                    { value: "phone", label: "شماره موبایل", icon: <Phone size={14} /> },
                    { value: "password", label: "نام کاربری و رمز", icon: <KeyRound size={14} /> },
                  ]}
                >
                  {/* Tab 1: Phone OTP */}
                  <TabContent value="phone" className="mt-5 outline-none">
                    {phoneOtpMode === "unconfigured" && (
                      <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-800">
                        سرویس پیامک هنوز در سرور پیکربندی نشده است (برای تست بدون پنل پیامک می‌توانید از تب نام کاربری و رمز استفاده کنید).
                      </div>
                    )}

                    <AnimatePresence mode="wait" initial={false}>
                      {phoneStep === "phone" ? (
                        <motion.form
                          key="otp-step-phone"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          onSubmit={handleRequestOtp}
                          className="space-y-4"
                        >
                          <label className="block text-[11px] font-bold text-neutral-600">
                            شماره موبایل
                            <span className="relative mt-1.5 block">
                              <Phone
                                size={16}
                                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                              />
                              <input
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                value={phoneInput}
                                onChange={(e) => setPhoneInput(e.target.value)}
                                placeholder="09123456789"
                                dir="ltr"
                                className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-10 pl-3 text-left text-sm font-medium text-neutral-900 outline-none transition focus:border-forest-950 focus:bg-white focus:ring-4 focus:ring-primary-100/70"
                                required
                              />
                            </span>
                          </label>

                          <button
                            type="submit"
                            disabled={loading || phoneOtpMode === "unconfigured"}
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-950 text-xs font-black text-white shadow-sm transition hover:bg-sage-800 disabled:opacity-50"
                          >
                            <Phone size={15} />
                            <span>{loading ? "در حال ارسال کد…" : "دریافت کد تایید پیامکی"}</span>
                          </button>
                        </motion.form>
                      ) : (
                        <motion.form
                          key="otp-step-code"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          onSubmit={handleVerifyOtp}
                          className="space-y-4"
                        >
                          <div className="flex items-center justify-between rounded-xl bg-sage-50/80 px-3.5 py-2.5 text-xs">
                            <span className="font-bold text-forest-950" dir="ltr">
                              {normalizedPhone}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setPhoneStep("phone");
                                setError("");
                                setInfoNote("");
                                setDevCode(null);
                              }}
                              className="text-[11px] font-bold text-primary-700 hover:underline"
                            >
                              تغییر شماره
                            </button>
                          </div>

                          <label className="block text-[11px] font-bold text-neutral-600">
                            کد تایید ۶ رقمی
                            <input
                              type="text"
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              maxLength={6}
                              value={otpCode}
                              onChange={(e) =>
                                setOtpCode(toAsciiDigits(e.target.value).replace(/\D/g, "").slice(0, 6))
                              }
                              placeholder="••••••"
                              dir="ltr"
                              className="mt-1.5 h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-center text-lg font-black tracking-[0.45em] text-forest-950 outline-none transition focus:border-forest-950 focus:bg-white focus:ring-4 focus:ring-primary-100/70"
                              required
                              autoFocus
                            />
                          </label>

                          <label className="block text-[11px] font-bold text-neutral-600">
                            نام نمایشی (اختیاری - برای کاربران جدید)
                            <input
                              type="text"
                              autoComplete="name"
                              value={otpDisplayName}
                              onChange={(e) => setOtpDisplayName(e.target.value)}
                              placeholder="مثلاً سارا احمدی"
                              className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-xs text-neutral-900 outline-none transition focus:border-forest-950 focus:bg-white"
                            />
                          </label>

                          {devCode && (
                            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-900">
                              <span>
                                کد تست آزمایشی:{" "}
                                <strong className="font-mono text-xs" dir="ltr">
                                  {devCode}
                                </strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => setOtpCode(devCode)}
                                className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-800"
                              >
                                پر کردن خودکار
                              </button>
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={loading || otpCode.length !== 6}
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-950 text-xs font-black text-white shadow-sm transition hover:bg-sage-800 disabled:opacity-50"
                          >
                            <CheckCircle2 size={15} />
                            <span>{loading ? "در حال بررسی…" : "تایید و ورود"}</span>
                          </button>

                          <div className="text-center">
                            {resendSeconds > 0 ? (
                              <p className="text-[11px] text-neutral-400">
                                ارسال مجدد کد تا {resendSeconds.toLocaleString("fa-IR")} ثانیه دیگر
                              </p>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRequestOtp()}
                                disabled={loading}
                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary-700 hover:underline"
                              >
                                <RefreshCw size={12} />
                                <span>ارسال مجدد کد تایید</span>
                              </button>
                            )}
                          </div>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </TabContent>

                  {/* Tab 2: Username & Password */}
                  <TabContent value="password" className="mt-5 outline-none">
                    <div className="mb-4 grid grid-cols-2 rounded-xl bg-neutral-100 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setPasswordMode("signin");
                          setError("");
                          setInfoNote("");
                        }}
                        className={`rounded-lg py-2 transition ${
                          passwordMode === "signin"
                            ? "bg-white text-forest-950 shadow-sm"
                            : "text-neutral-500 hover:text-neutral-800"
                        }`}
                      >
                        ورود با حساب قبلی
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPasswordMode("signup");
                          setError("");
                          setInfoNote("");
                        }}
                        className={`rounded-lg py-2 transition ${
                          passwordMode === "signup"
                            ? "bg-white text-forest-950 shadow-sm"
                            : "text-neutral-500 hover:text-neutral-800"
                        }`}
                      >
                        ساخت حساب جدید
                      </button>
                    </div>

                    {passwordMode === "signin" ? (
                      <form onSubmit={handlePasswordSignIn} className="space-y-3.5">
                        <label className="block text-[11px] font-bold text-neutral-600">
                          نام کاربری یا ایمیل
                          <span className="relative mt-1.5 block">
                            <UserIcon
                              size={16}
                              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                            />
                            <input
                              type="text"
                              autoComplete="username"
                              value={identifier}
                              onChange={(e) => setIdentifier(e.target.value)}
                              placeholder="username or email"
                              dir="ltr"
                              className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-10 pl-3 text-left text-xs text-neutral-900 outline-none transition focus:border-forest-950 focus:bg-white focus:ring-4 focus:ring-primary-100/70"
                              required
                            />
                          </span>
                        </label>

                        <label className="block text-[11px] font-bold text-neutral-600">
                          رمز عبور
                          <span className="relative mt-1.5 block">
                            <Lock
                              size={16}
                              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                            />
                            <input
                              type={showLoginPassword ? "text" : "password"}
                              autoComplete="current-password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              placeholder="••••••••"
                              dir="ltr"
                              className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-10 pl-10 text-left text-xs text-neutral-900 outline-none transition focus:border-forest-950 focus:bg-white focus:ring-4 focus:ring-primary-100/70"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowLoginPassword((v) => !v)}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                              aria-label={showLoginPassword ? "پنهان کردن رمز" : "نمایش رمز"}
                            >
                              {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </span>
                        </label>

                        <button
                          type="submit"
                          disabled={loading}
                          className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-950 text-xs font-black text-white shadow-sm transition hover:bg-sage-800 disabled:opacity-50"
                        >
                          <KeyRound size={15} />
                          <span>{loading ? "در حال بررسی…" : "ورود به حساب"}</span>
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handlePasswordSignUp} className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block text-[11px] font-bold text-neutral-600">
                            نام و نام‌خانوادگی
                            <input
                              type="text"
                              autoComplete="name"
                              value={regName}
                              onChange={(e) => setRegName(e.target.value)}
                              placeholder="مثلاً مهسا رضایی"
                              className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-xs text-neutral-900 outline-none focus:border-forest-950 focus:bg-white"
                              required
                            />
                          </label>

                          <label className="block text-[11px] font-bold text-neutral-600">
                            نام کاربری (انگلیسی)
                            <input
                              type="text"
                              autoComplete="username"
                              value={regUsername}
                              onChange={(e) => setRegUsername(e.target.value.toLowerCase())}
                              placeholder="mahsa_beauty"
                              dir="ltr"
                              className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-left text-xs text-neutral-900 outline-none focus:border-forest-950 focus:bg-white"
                              required
                            />
                          </label>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block text-[11px] font-bold text-neutral-600">
                            ایمیل (اختیاری)
                            <span className="relative mt-1.5 block">
                              <Mail
                                size={14}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                              />
                              <input
                                type="email"
                                autoComplete="email"
                                value={regEmail}
                                onChange={(e) => setRegEmail(e.target.value)}
                                placeholder="you@example.com"
                                dir="ltr"
                                className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-9 pl-3 text-left text-xs text-neutral-900 outline-none focus:border-forest-950 focus:bg-white"
                              />
                            </span>
                          </label>

                          <label className="block text-[11px] font-bold text-neutral-600">
                            موبایل (اختیاری)
                            <span className="relative mt-1.5 block">
                              <Phone
                                size={14}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
                              />
                              <input
                                type="tel"
                                autoComplete="tel"
                                value={regPhone}
                                onChange={(e) => setRegPhone(e.target.value)}
                                placeholder="09123456789"
                                dir="ltr"
                                className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 pr-9 pl-3 text-left text-xs text-neutral-900 outline-none focus:border-forest-950 focus:bg-white"
                              />
                            </span>
                          </label>
                        </div>

                        <label className="block text-[11px] font-bold text-neutral-600">
                          رمز عبور
                          <span className="relative mt-1.5 block">
                            <input
                              type={showRegPassword ? "text" : "password"}
                              autoComplete="new-password"
                              value={regPassword}
                              onChange={(e) => setRegPassword(e.target.value)}
                              placeholder="حداقل ۸ کاراکتر (حرف + عدد)"
                              dir="ltr"
                              className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 pl-10 text-left text-xs text-neutral-900 outline-none focus:border-forest-950 focus:bg-white"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowRegPassword((v) => !v)}
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                              aria-label={showRegPassword ? "پنهان کردن رمز" : "نمایش رمز"}
                            >
                              {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </span>
                        </label>

                        <label className="block text-[11px] font-bold text-neutral-600">
                          تکرار رمز عبور
                          <input
                            type={showRegPassword ? "text" : "password"}
                            autoComplete="new-password"
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            placeholder="تکرار رمز عبور"
                            dir="ltr"
                            className="mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-3 text-left text-xs text-neutral-900 outline-none focus:border-forest-950 focus:bg-white"
                            required
                          />
                        </label>

                        <button
                          type="submit"
                          disabled={loading}
                          className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-950 text-xs font-black text-white shadow-sm transition hover:bg-sage-800 disabled:opacity-50"
                        >
                          <UserPlus size={15} />
                          <span>{loading ? "در حال ساخت حساب…" : "ثبت‌نام و ورود"}</span>
                        </button>
                      </form>
                    )}
                  </TabContent>
                </Tabs>
              </div>
            )}

            {infoNote && !error && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-xs leading-5 text-emerald-800"
                role="status"
              >
                {infoNote}
              </motion.p>
            )}

            {error && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs leading-5 text-rose-700"
                role="alert"
              >
                {error}
              </motion.p>
            )}

            <p className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-neutral-400">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>نشست امن با رمزنگاری استاندارد و کوکی HttpOnly</span>
            </p>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
