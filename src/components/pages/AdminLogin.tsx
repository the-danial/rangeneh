"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";

export default function AdminLogin({ onLogin, onBackToStore }: { onLogin: (username: string, password: string) => Promise<{ ok: boolean; message?: string }>; onBackToStore?: () => void }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    const result = await onLogin(username, password);
    if (!result.ok) {
      setError(result.message || "نام کاربری یا رمز عبور نادرست است");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-forest-950 px-4 py-16 text-white">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-500/15 blur-3xl" /><div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-[#d7b56d]/10 blur-3xl" />
      {onBackToStore && <button onClick={onBackToStore} className="absolute right-5 top-5 z-10 flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-xs text-white/60 hover:text-white"><span>بازگشت به فروشگاه</span><ArrowRight size={14} /></button>}
      <motion.section className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[.055] p-7 shadow-2xl backdrop-blur-xl md:p-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center"><Logo size={70} className="mx-auto" /><h1 className="mt-4 text-xl font-black">پنل مدیریت رنگنه</h1><p className="mt-2 text-xs text-white/45">اینجا کالاها، تخفیف‌ها، اعلان‌ها و سفارش‌ها رو مدیریت کن</p></div>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-xs font-bold text-white/65">نام کاربری<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-normal text-white outline-none focus:border-primary-300" dir="ltr" /></label>
          <label className="block text-xs font-bold text-white/65">رمز عبور<span className="relative mt-2 block"><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required className="h-12 w-full rounded-xl border border-white/10 bg-white/5 px-3 pl-11 text-sm font-normal text-white outline-none focus:border-primary-300" dir="ltr" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" aria-label={showPassword ? "پنهان کردن رمز" : "نمایش رمز"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-rose-500/10 p-3 text-center text-xs text-rose-200" role="alert">{error}</motion.p>}
          {process.env.NODE_ENV !== "production" && <p className="rounded-xl border border-white/5 bg-white/5 p-3 text-[10px] leading-5 text-white/40">ورود توسعه: <code dir="ltr">admin</code> / <code dir="ltr">rangeneh2024</code></p>}
          <button type="submit" disabled={loading} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary-600 text-sm font-black text-white transition hover:bg-primary-500 disabled:opacity-60"><Lock size={16} />{loading ? "در حال بررسی…" : "ورود به مدیریت"}</button>
        </form>
        <p className="mt-5 flex items-center justify-center gap-2 text-[10px] text-white/35"><ShieldCheck size={13} /> نشست امن و نامرئی در کوکی مرورگر</p>
      </motion.section>
    </main>
  );
}
