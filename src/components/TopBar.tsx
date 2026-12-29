"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  User,
  ShoppingBag,
  X,
  KeyRound,
  Package,
  ExternalLink,
  LogIn,
  LogOut,
  Check,
  Pencil,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import Logo from "@/components/Logo";
import AppDialog from "@/components/ui/AppDialog";
import { mapAuthUserToStoreUser, type ApiAuthUser } from "@/components/Providers";

export default function TopBar({ onCartClick }: { onCartClick: () => void }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [logoTapCount, setLogoTapCount] = useState(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartCount = useStore((s) => s.getCartCount());
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const user = useStore((s) => s.user);
  const setUser = useStore((s) => s.setUser);
  const showToast = useStore((s) => s.showToast);

  const isSignedIn = Boolean(user && !user.isGuest);

  useEffect(() => () => {
    if (tapTimer.current) clearTimeout(tapTimer.current);
  }, []);

  useEffect(() => {
    setAvatarBroken(false);
  }, [user?.avatar]);

  const handleLogoTap = () => {
    if (tapTimer.current) clearTimeout(tapTimer.current);
    const next = logoTapCount + 1;
    setLogoTapCount(next >= 5 ? 0 : next);
    tapTimer.current = setTimeout(() => setLogoTapCount(0), 1800);
    if (next >= 5) {
      showToast("در حال انتقال به مدیریت رنگنه…", "info");
      setTimeout(() => { window.location.href = "/admin"; }, 500);
    }
  };

  const handleLogout = async () => {
    setSavingProfile(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setEditingName(false);
      setIsProfileOpen(false);
      showToast("از حسابت خارج شدی", "info");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveName = async (event: React.FormEvent) => {
    event.preventDefault();
    if (savingProfile || draftName.trim().length < 2) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: draftName.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { user?: ApiAuthUser; message?: string };
      if (!res.ok || !data.user) {
        showToast(data.message || "ذخیره نام انجام نشد", "error");
        return;
      }
      setUser(mapAuthUserToStoreUser(data.user));
      setEditingName(false);
      showToast("نام پروفایل بروزرسانی شد", "success");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/60 liquid-glass safe-top">
        <div className="site-container flex min-h-[64px] items-center justify-between gap-2 py-2 md:min-h-[76px] md:gap-5">
          <button
            onClick={() => setIsProfileOpen(true)}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white bg-white/70 shadow-sm transition hover:bg-white active:scale-95"
            aria-label={isSignedIn ? `حساب کاربری ${user?.name}` : "ورود و حساب کاربری"}
          >
            {isSignedIn && user?.avatar && !avatarBroken ? (
              <img
                src={user.avatar}
                alt={user.name}
                onError={() => setAvatarBroken(true)}
                className="h-9 w-9 rounded-full object-cover"
              />
            ) : (
              <User size={19} className="text-primary-700" />
            )}
            {isSignedIn && (
              <span
                className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </button>

          <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
            <AnimatePresence mode="wait" initial={false}>
              {!isSearchOpen ? (
                <motion.div key="brand" className="flex min-w-0 flex-1 items-center justify-between gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <button onClick={handleLogoTap} className="flex shrink-0 items-center gap-2 rounded-xl text-right" aria-label="رنگنه">
                    <Logo size={39} className="md:h-11 md:w-11" />
                    <span>
                      <span className="block text-lg font-black leading-none tracking-tight text-forest-950">رنگنه</span>
                      <span className="mt-1 block text-[8px] font-semibold tracking-[.28em] text-primary-700" dir="ltr">RANGENEH</span>
                    </span>
                  </button>
                  <button onClick={() => setIsSearchOpen(true)} className="flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-neutral-200/70 bg-white/75 px-3 text-neutral-400 shadow-sm transition hover:border-primary-300 hover:text-primary-700 md:h-11 md:min-w-[240px] md:justify-start" aria-label="باز کردن جستجو">
                    <Search size={17} />
                    <span className="hidden text-xs md:inline">چی لازم داری؟ جستجو کن…</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div key="search" className="flex flex-1 items-center gap-2" initial={{ opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <div className="relative flex-1">
                    <Search size={17} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="اسم محصول، برند یا رنگ رو بنویس…"
                      className="h-11 w-full rounded-full border border-primary-200 bg-[color:var(--surface)] pr-10 pl-9 text-xs text-neutral-900 outline-none placeholder:text-neutral-400 focus:ring-4 focus:ring-primary-100 md:text-sm"
                      autoFocus
                      aria-label="جستجوی محصولات"
                    />
                    {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-label="پاک کردن جستجو"><X size={15} /></button>}
                  </div>
                  <button onClick={() => { setIsSearchOpen(false); setSearchQuery(""); }} className="min-h-10 px-1 text-xs font-bold text-neutral-500">بستن</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={onCartClick} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white bg-white/70 shadow-sm transition hover:bg-white active:scale-95" aria-label={`سبد خرید، ${cartCount} کالا`}>
            <ShoppingBag size={20} className="text-forest-950" />
            {cartCount > 0 && (
              <motion.span key={cartCount} initial={{ scale: .4 }} animate={{ scale: 1 }} className="absolute -left-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-black leading-5 text-white ring-2 ring-white">
                {cartCount > 99 ? "+۹۹" : cartCount.toLocaleString("fa-IR")}
              </motion.span>
            )}
          </button>
        </div>
      </header>

      <AppDialog
        open={isProfileOpen}
        onOpenChange={(open) => {
          setIsProfileOpen(open);
          if (!open) setEditingName(false);
        }}
        title={isSignedIn ? user?.name || "کاربر رنگنه" : "کاربر مهمان"}
        description={isSignedIn ? "حساب کاربری تاییدشده رنگنه" : "همراه خوش‌سلیقه رنگنه"}
      >
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-sage-50/70 p-3">
          {isSignedIn && user?.avatar && !avatarBroken ? (
            <img
              src={user.avatar}
              alt={user.name}
              onError={() => setAvatarBroken(true)}
              className="h-12 w-12 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-lg font-black text-primary-700">
              {user?.name?.[0] ?? "ر"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            {isSignedIn ? (
              <>
                <div className="flex items-center gap-2">
                  <p className="truncate text-xs font-bold text-neutral-900">{user?.name}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(user?.name || "");
                      setEditingName((v) => !v);
                    }}
                    className="rounded-full p-1 text-neutral-400 hover:bg-white hover:text-primary-700"
                    aria-label="ویرایش نام"
                  >
                    <Pencil size={12} />
                  </button>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-neutral-500" dir="ltr">
                  {user?.username ? `@${user.username}` : user?.phone || user?.email}
                </p>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-neutral-900">هنوز وارد حسابت نشدی</p>
                <p className="mt-0.5 text-[11px] text-neutral-500">با گوگل، شماره موبایل یا نام کاربری وارد شو</p>
              </>
            )}
          </div>
        </div>

        {isSignedIn && editingName && (
          <form onSubmit={handleSaveName} className="mb-4 flex gap-2">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="نام نمایشی جدید"
              className="h-10 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-xs outline-none focus:border-forest-950"
              required
            />
            <button
              type="submit"
              disabled={savingProfile || draftName.trim().length < 2}
              className="flex h-10 items-center gap-1 rounded-xl bg-forest-950 px-3 text-xs font-bold text-white disabled:opacity-50"
            >
              <Check size={14} /> ذخیره
            </button>
          </form>
        )}

        <div className="space-y-2.5">
          {!isSignedIn ? (
            <Link
              href="/login"
              onClick={() => setIsProfileOpen(false)}
              className="flex w-full items-center justify-between rounded-2xl bg-forest-950 p-4 text-right text-white shadow-sm transition hover:bg-sage-800"
            >
              <span className="flex items-center gap-3 text-sm font-black">
                <LogIn size={18} /> ورود یا ساخت حساب کاربری
              </span>
              <span className="text-[11px] text-white/75">گوگل / موبایل / رمز</span>
            </Link>
          ) : null}

          {isSignedIn && (
            <Link
              href="/profile"
              onClick={() => setIsProfileOpen(false)}
              className="flex w-full items-center justify-between rounded-2xl border border-neutral-100 bg-white p-4 text-right shadow-sm transition hover:border-primary-200"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-neutral-800"><User size={19} className="text-primary-600" /> پروفایل و تاریخچه سفارش‌ها</span>
              <span className="text-xs text-neutral-400">مشاهده</span>
            </Link>
          )}

          <button
            onClick={() => { setIsProfileOpen(false); onCartClick(); }}
            className="flex w-full items-center justify-between rounded-2xl border border-neutral-100 bg-white p-4 text-right shadow-sm transition hover:border-primary-200"
          >
            <span className="flex items-center gap-3 text-sm font-bold text-neutral-800"><Package size={19} className="text-primary-600" /> سبد خرید</span>
            <span className="text-xs text-neutral-400">مشاهده</span>
          </button>

          {isSignedIn && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={savingProfile}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-100 bg-rose-50/70 py-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
            >
              <LogOut size={15} /> خروج از حساب کاربری
            </button>
          )}
        </div>

        <div className="mt-5 border-t border-neutral-100 pt-4">
          <button onClick={() => { window.location.href = "/admin"; }} className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[11px] font-bold text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700">
            <KeyRound size={14} /> ورود همکاران و مدیریت <ExternalLink size={12} />
          </button>
        </div>
      </AppDialog>
    </>
  );
}
