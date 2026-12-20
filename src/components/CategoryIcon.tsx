import {
  Brush,
  Droplets,
  Eye,
  Flower2,
  Heart,
  Package,
  Palette,
  Scissors,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export const categoryIconOptions: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "skincare", label: "مراقبت پوست", icon: Droplets },
  { id: "face", label: "آرایش صورت", icon: Palette },
  { id: "lips", label: "آرایش لب", icon: Heart },
  { id: "eyes", label: "آرایش چشم", icon: Eye },
  { id: "perfume", label: "عطر و رایحه", icon: Flower2 },
  { id: "hair", label: "مراقبت مو", icon: Scissors },
  { id: "nails", label: "ناخن", icon: Sparkles },
  { id: "tools", label: "ابزار آرایش", icon: Brush },
  { id: "general", label: "دسته عمومی", icon: Package },
];

const legacyIcons: Record<string, string> = {
  "\u{1F9F4}": "skincare",
  "\u{1F484}": "face",
  "\u{1F444}": "lips",
  "\u{1F441}\u{FE0F}": "eyes",
  "\u{1F338}": "perfume",
  "\u{1F487}": "hair",
  "\u{1F485}": "nails",
  "\u{1F58C}\u{FE0F}": "tools",
};

export function normalizeCategoryIcon(icon: string) {
  return legacyIcons[icon] ?? (categoryIconOptions.some((option) => option.id === icon) ? icon : "general");
}

export default function CategoryIcon({ icon, size = 24, className = "" }: { icon: string; size?: number; className?: string }) {
  const normalized = normalizeCategoryIcon(icon);
  const Icon = categoryIconOptions.find((option) => option.id === normalized)?.icon ?? Package;
  return <Icon size={size} strokeWidth={1.7} className={className} aria-hidden="true" />;
}
