"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Info, AlertCircle } from "lucide-react";
import { useStore } from "@/store/useStore";

export default function Toast() {
  const toast = useStore((s) => s.toast);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] w-[92%] max-w-[380px] pointer-events-none safe-top"
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
        >
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl liquid-glass-dark shadow-2xl">
            {toast.type === "success" && (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            )}
            {toast.type === "info" && (
              <Info size={18} className="text-sky-300 shrink-0" />
            )}
            {toast.type === "error" && (
              <AlertCircle size={18} className="text-rose-400 shrink-0" />
            )}
            <span className="text-xs font-bold text-white leading-5">
              {toast.message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
