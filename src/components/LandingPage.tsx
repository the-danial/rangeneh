"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/Logo";

interface LandingPageProps {
  onComplete: () => void;
}

export default function LandingPage({ onComplete }: LandingPageProps) {
  const [isExiting, setIsExiting] = useState(false);
  const reduceMotion = useReducedMotion();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleEnter = () => {
    if (isExiting) return;
    setIsExiting(true);
    timerRef.current = setTimeout(onComplete, reduceMotion ? 0 : 520);
  };

  const entrance = (delay: number) => ({
    initial: reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: reduceMotion ? 0 : delay, duration: reduceMotion ? 0.15 : 0.8, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <motion.main
      className="fixed inset-0 z-[100] min-h-dvh overflow-hidden bg-[#153b33] text-white select-none"
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1, scale: isExiting && !reduceMotion ? 1.025 : 1 }}
      transition={{ duration: reduceMotion ? 0.1 : 0.52, ease: [0.76, 0, 0.24, 1] }}
      aria-label="خوش آمدید به رنگنه"
    >
      <div className="absolute inset-0 landing-aurora" />
      <div className="absolute inset-0 landing-grain opacity-40" />

      {/* One sculptural orbit frames the mascara mark instead of decorative copy. */}
      <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <motion.div
          className="w-[19rem] h-[19rem] sm:w-[25rem] sm:h-[25rem] rounded-full border border-white/10"
          initial={{ opacity: 0, scale: 0.75, rotate: -18 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: reduceMotion ? 0 : 1.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="absolute inset-7 rounded-full border border-[#e5c37c]/20" />
          <div className="absolute inset-16 rounded-full bg-white/[0.035] backdrop-blur-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />
          {!reduceMotion && (
            <motion.span
              className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f4d996] shadow-[0_0_24px_#f4d996]"
              animate={{ rotate: 360 }}
              style={{ transformOrigin: "0 calc(9.5rem + 5px)" }}
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
            />
          )}
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col items-center justify-center px-6 py-10 text-center">
        <motion.div
          {...entrance(0.08)}
          className="relative mb-1 drop-shadow-[0_24px_35px_rgba(5,22,18,0.3)]"
        >
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -7, 0], rotate: [0, 1.5, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Logo size={154} className="sm:h-[190px] sm:w-[190px]" />
          </motion.div>
        </motion.div>

        <motion.div {...entrance(0.28)}>
          <h1 className="text-[3.35rem] leading-none font-black tracking-[-0.055em] sm:text-7xl">رنگنه</h1>
          <p className="mt-3 text-[10px] font-medium tracking-[0.48em] text-[#ecd49f]" dir="ltr">RANGENEH</p>
        </motion.div>

        <motion.p {...entrance(0.42)} className="mt-6 text-base font-medium text-white/75 sm:text-lg">
          رنگی تازه، هر روزِ تو
        </motion.p>

        <motion.button
          {...entrance(0.56)}
          onClick={handleEnter}
          disabled={isExiting}
          className="group mt-10 flex min-h-14 items-center gap-5 rounded-full bg-[#f8f2eb] py-2 pl-2 pr-7 text-sm font-extrabold text-[#173c34] shadow-[0_18px_50px_rgba(4,22,17,0.28)] outline-none transition-transform hover:scale-[1.025] active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[#e5c37c]/50 sm:mt-12"
        >
          <span>ورود به رنگنه</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c65f7b] text-white transition-transform duration-300 group-hover:-translate-x-1">
            <ArrowLeft size={18} />
          </span>
        </motion.button>
      </div>

      <motion.div
        className="absolute bottom-0 left-0 right-0 h-1 origin-right bg-gradient-to-l from-[#e5c37c] via-[#d77891] to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: reduceMotion ? 0 : 1.25, ease: [0.16, 1, 0.3, 1] }}
      />
    </motion.main>
  );
}
