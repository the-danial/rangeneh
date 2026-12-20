"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
  dark?: boolean;
}

export default function AppDialog({ open, onOpenChange, title, description, children, wide = false, dark = false }: AppDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div className="fixed inset-0 z-[80] bg-charcoal-950/65 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild onOpenAutoFocus={(event) => event.preventDefault()}>
              <div className="pointer-events-none fixed inset-0 z-[90] flex items-end justify-center md:items-center md:p-6">
                <motion.section
                  className={`pointer-events-auto flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] border shadow-2xl md:rounded-[2rem] ${wide ? "max-w-3xl" : "max-w-lg"} ${dark ? "border-white/10 bg-[#1b221d] text-white" : "border-neutral-100 bg-[#fdfbf9] text-neutral-900"}`}
                  initial={{ opacity: 0, y: 40, scale: .98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 30, scale: .98 }}
                  transition={{ type: "spring", damping: 30, stiffness: 340 }}
                >
                  <header className={`flex items-start justify-between gap-4 border-b p-5 md:px-6 ${dark ? "border-white/10" : "border-neutral-100"}`}>
                    <div>
                      <Dialog.Title className="text-lg font-black">{title}</Dialog.Title>
                      {description && <Dialog.Description className={`mt-1.5 text-xs leading-5 ${dark ? "text-white/45" : "text-neutral-500"}`}>{description}</Dialog.Description>}
                    </div>
                    <Dialog.Close className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${dark ? "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white" : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"}`} aria-label="بستن پنجره">
                      <X size={18} />
                    </Dialog.Close>
                  </header>
                  <div className="overflow-y-auto p-5 safe-bottom md:p-6">{children}</div>
                </motion.section>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
