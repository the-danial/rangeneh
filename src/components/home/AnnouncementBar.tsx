"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Megaphone } from "lucide-react";
import type { Announcement } from "@/store/useStore";

interface AnnouncementBarProps {
  announcements: Announcement[];
  onCategoryClick: (categoryId: string) => void;
}

export default function AnnouncementBar({ announcements, onCategoryClick }: AnnouncementBarProps) {
  const activeItems = announcements.filter((item) => item.isActive);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const safeIndex = activeItems.length ? index % activeItems.length : 0;

  useEffect(() => {
    if (activeItems.length <= 1 || paused || reduceMotion) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % activeItems.length), 5200);
    return () => clearInterval(timer);
  }, [activeItems.length, paused, reduceMotion]);

  if (!activeItems.length) return null;
  const current = activeItems[safeIndex];

  const handleAction = () => {
    if (current.categoryId) {
      onCategoryClick(current.categoryId);
      return;
    }
    document.querySelector("footer")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      className="site-container mt-4 md:mt-6"
      aria-label="خبرها و اعلان‌های رنگنه"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[1.6rem] bg-forest-950 px-4 py-4 text-white shadow-[0_16px_36px_rgba(21,59,51,.16)] md:px-6 md:py-5">
        <div className="pointer-events-none absolute -left-10 -top-16 h-40 w-40 rounded-full bg-primary-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-black text-[#e8ca8c]">
                <Megaphone size={13} />
                {current.badge}
              </span>
              <span className="text-[10px] text-white/45">{(safeIndex + 1).toLocaleString("fa-IR")} از {activeItems.length.toLocaleString("fa-IR")}</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={current.id}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduceMotion ? 0.05 : 0.24 }}
                className="text-sm font-bold leading-7 text-white md:text-base"
              >
                {current.text}
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {current.linkLabel && (
              <button onClick={handleAction} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#e8ca8c] px-4 text-xs font-black text-forest-950">
                {current.linkLabel}
                <ArrowLeft size={14} />
              </button>
            )}
            {activeItems.length > 1 && (
              <div className="flex items-center gap-1">
                <button onClick={() => setIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white" aria-label="خبر قبلی"><ChevronRight size={16} /></button>
                <button onClick={() => setIndex((prev) => (prev + 1) % activeItems.length)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white" aria-label="خبر بعدی"><ChevronLeft size={16} /></button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
