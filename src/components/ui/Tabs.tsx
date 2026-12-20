"use client";

import type { ReactNode } from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import { motion } from "framer-motion";

export interface TabOption {
  value: string;
  label: string;
  icon?: ReactNode;
  badge?: number;
}

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  items: TabOption[];
  layoutId: string;
  variant?: "underline" | "pill";
  dark?: boolean;
  children: ReactNode;
}

export function Tabs({ value, onValueChange, items, layoutId, variant = "underline", dark = false, children }: TabsProps) {
  return (
    <RadixTabs.Root value={value} onValueChange={onValueChange} dir="rtl">
      <RadixTabs.List
        className={`flex items-center overflow-x-auto hide-scrollbar ${
          variant === "underline"
            ? "gap-6 border-b border-neutral-200/70 pb-1"
            : "gap-1.5"
        }`}
      >
        {items.map((item) => {
          const isActive = value === item.value;
          return (
            <RadixTabs.Trigger
              key={item.value}
              value={item.value}
              className={
                variant === "underline"
                  ? `relative pb-2 text-xs font-bold whitespace-nowrap transition-colors ${
                      isActive ? "text-emerald-800" : "text-neutral-400 hover:text-neutral-700"
                    }`
                  : `relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                      isActive
                        ? "text-white"
                        : dark
                        ? "bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-neutral-200"
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70"
                    }`
              }
            >
              {isActive && variant === "pill" && (
                <motion.span
                  layoutId={layoutId}
                  className="absolute inset-0 rounded-xl bg-emerald-600 shadow-md shadow-emerald-600/30"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-black leading-none ${
                      isActive
                        ? "bg-white text-emerald-800"
                        : "bg-amber-500 text-neutral-950"
                    }`}
                  >
                    {item.badge.toLocaleString("fa-IR")}
                  </span>
                )}
              </span>
              {isActive && variant === "underline" && (
                <motion.span
                  layoutId={layoutId}
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-700"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
            </RadixTabs.Trigger>
          );
        })}
      </RadixTabs.List>
      {children}
    </RadixTabs.Root>
  );
}

export const TabContent = RadixTabs.Content;
