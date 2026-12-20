"use client";

import * as RadixSwitch from "@radix-ui/react-switch";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel?: string;
  dark?: boolean;
}

export default function Switch({ checked, onCheckedChange, ariaLabel, dark = false }: SwitchProps) {
  return (
    <RadixSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={ariaLabel}
      dir="ltr"
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 ${
        checked
          ? "border-emerald-500 bg-emerald-600"
          : dark
          ? "border-white/15 bg-white/10"
          : "border-neutral-200 bg-neutral-200"
      }`}
    >
      <RadixSwitch.Thumb
        className={`pointer-events-none block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-5.5" : "translate-x-0.5"
        }`}
      />
    </RadixSwitch.Root>
  );
}
