"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, User, ShoppingBag, X, KeyRound, Package, ExternalLink } from "lucide-react";
import { useStore } from "@/store/useStore";
import Logo from "@/components/Logo";
import AppDialog from "@/components/ui/AppDialog";

export default function TopBar({ onCartClick }: { onCartClick: () => void }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [logoTapCount, setLogoTapCount] = useState(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartCount = useStore((s) => s.getCartCount());
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const user = useStore((s) => s.user);
  const showToast = useStore((s) => s.showToast);

  useEffect(() => () => {
    if (tapTimer.current) clearTimeout(tapTimer.current);
  }, []);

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

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/60 liquid-glass safe-top">
        <div className="site-container flex min-h-[64px] items-center justify-between gap-2 py-2 md:min-h-[76px] md:gap-5">
          <button onClick={() => setIsProfileOpen(true)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white bg-white/70 shadow-sm transition hover:bg-white active:scale-95" aria-label="حساب کاربری">
            <User size={19} className="text-primary-700" />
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
                      className="h-11 w-full rounded-full border border-primary-200 bg-white pr-10 pl-9 text-xs text-neutral-900 outline-none placeholder:text-neutral-400 focus:ring-4 focus:ring-primary-100 md:text-sm"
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
        onOpenChange={setIsProfileOpen}
        title={user?.name || "کاربر مهمان"}
        description="همراه خوش‌سلیقه رنگنه"
      >
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-sage-50/70 p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-lg font-black text-primary-700">{user?.name?.[0] ?? "ر"}</div>
          <div>
            <p className="text-xs font-bold text-neutral-900">خوش اومدی به پروفایلت</p>
            <p className="mt-0.5 text-[11px] text-neutral-500">سبد خرید و سفارش‌هات همین‌جا دم دستته</p>
          </div>
        </div>
        <button onClick={() => { setIsProfileOpen(false); onCartClick(); }} className="flex w-full items-center justify-between rounded-2xl border border-neutral-100 bg-white p-4 text-right shadow-sm">
          <span className="flex items-center gap-3 text-sm font-bold text-neutral-800"><Package size={19} className="text-primary-600" /> سبد خرید و سفارش‌هام</span>
          <span className="text-xs text-neutral-400">مشاهده</span>
        </button>
        <div className="mt-5 border-t border-neutral-100 pt-4">
          <button onClick={() => { window.location.href = "/admin"; }} className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[11px] font-bold text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700">
            <KeyRound size={14} /> ورود همکاران و مدیریت <ExternalLink size={12} />
          </button>
        </div>
      </AppDialog>
    </>
  );
}
