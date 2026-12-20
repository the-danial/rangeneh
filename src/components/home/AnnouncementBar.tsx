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
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % activeItems.length);
    }, 4800);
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
      className="site-container mt-4 md:mt-5"
      aria-label="خبرها و اعلان‌های رنگنه"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-2xl border border-sage-200/75 bg-white/90 px-3 py-2.5 shadow-[0_6px_22px_rgba(21,59,51,0.045)] backdrop-blur-sm md:px-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="flex items-center justify-between gap-2 sm:flex-1 sm:min-w-0">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest-950 px-2.5 py-1 text-[10px] font-black text-white">
                <span className="relative flex h-1.5 w-1.5">
                  {!reduceMotion && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e8ca8c] opacity-75" />
                  )}
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#e8ca8c]" />
                </span>
                <Megaphone size={11} className="text-[#e8ca8c]" />
                <span>{current.badge}</span>
              </span>

              <div className="hidden min-w-0 flex-1 overflow-hidden sm:block">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={current.id}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: reduceMotion ? 0.05 : 0.24 }}
                    className="truncate text-xs font-bold text-neutral-800"
                  >
                    {current.text}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {current.linkLabel && (
                <button
                  onClick={handleAction}
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-primary-50 px-2.5 text-[10px] font-extrabold text-primary-700 transition hover:bg-primary-100"
                >
                  <span>{current.linkLabel}</span>
                  <ArrowLeft size={11} />
                </button>
              )}
              {activeItems.length > 1 && (
                <div className="flex items-center gap-0.5 border-r border-neutral-200/70 pr-1.5">
                  <button
                    onClick={() => setIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-sage-50 hover:text-forest-950"
                    aria-label="خبر قبلی"
                  >
                    <ChevronRight size={14} />
                  </button>
                  <button
                    onClick={() => setIndex((prev) => (prev + 1) % activeItems.length)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-sage-50 hover:text-forest-950"
                    aria-label="خبر بعدی"
                  >
                    <ChevronLeft size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="sm:hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={current.id}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                transition={{ duration: reduceMotion ? 0.05 : 0.22 }}
                className="text-[11px] font-bold leading-5 text-neutral-800"
              >
                {current.text}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
