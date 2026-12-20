"use client";

import { motion } from "framer-motion";
import { Home, Grid3X3, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { useStore } from "@/store/useStore";

export type TabId = "home" | "categories" | "wishlist" | "cart" | "about";

export default function NavBar({ activeTab, onTabChange }: { activeTab: TabId; onTabChange: (tab: TabId) => void }) {
  const cartCount = useStore((s) => s.getCartCount());
  const wishlistCount = useStore((s) => s.wishlist.length);
  const tabs = [
    { id: "home" as const, label: "خانه", icon: Home },
    { id: "categories" as const, label: "دسته‌ها", icon: Grid3X3 },
    { id: "wishlist" as const, label: "پسندیده‌ها", icon: Heart, badge: wishlistCount },
    { id: "cart" as const, label: "سبد خرید", icon: ShoppingBag, badge: cartCount },
    { id: "about" as const, label: "رنگنه", icon: Sparkles },
  ];

  return (
    <nav className="pointer-events-none fixed bottom-0 left-0 right-0 z-40 safe-bottom" aria-label="ناوبری اصلی">
      <div className="pointer-events-auto mx-auto mb-2 w-[calc(100%-1.25rem)] max-w-[650px] rounded-[1.65rem] liquid-glass-nav p-1.5 md:mb-4 md:p-2">
        <div className="grid grid-cols-5 gap-0.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => onTabChange(tab.id)} className={`relative flex min-h-[52px] min-w-0 flex-col items-center justify-center rounded-[1.25rem] px-1 py-1.5 transition-colors md:min-h-[56px] ${active ? "text-white" : "text-neutral-500 hover:bg-white/60 hover:text-forest-950"}`} aria-current={active ? "page" : undefined} aria-label={tab.label}>
                {active && <motion.span layoutId="activeNavPill" className="absolute inset-0 rounded-[1.25rem] bg-forest-950 shadow-lg shadow-forest-950/20" transition={{ type: "spring", stiffness: 430, damping: 34 }} />}
                <span className="relative z-10">
                  <Icon size={19} fill={active && tab.id === "wishlist" ? "currentColor" : "none"} />
                  {!!tab.badge && <span className={`absolute -right-2.5 -top-2 flex min-w-4 items-center justify-center rounded-full px-1 text-[8px] font-black leading-4 ${active ? "bg-white text-forest-950" : "bg-primary-600 text-white"}`}>{tab.badge > 99 ? "+۹۹" : tab.badge.toLocaleString("fa-IR")}</span>}
                </span>
                <span className="relative z-10 mt-1 max-w-full truncate text-[9px] font-bold md:text-[10px]">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
