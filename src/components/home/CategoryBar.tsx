"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Category } from "@/store/useStore";
import CategoryIcon from "@/components/CategoryIcon";

const tones = [
  "from-[#e7f0e8] to-[#c5d8c8]",
  "from-[#fbe7ec] to-[#f3c9d4]",
  "from-[#f6eee4] to-[#e6d3bc]",
  "from-[#eee7f6] to-[#d9ccea]",
  "from-[#e7f3ef] to-[#c5ddd4]",
  "from-[#f8eadf] to-[#efd0b8]",
  "from-[#e8eef6] to-[#cdd8ea]",
  "from-[#f4eee6] to-[#e4d4c2]",
];

export default function CategoryBar({
  categories,
  onCategoryClick,
}: {
  categories: Category[];
  onCategoryClick: (categoryId: string) => void;
}) {
  return (
    <section className="site-container mt-8 md:mt-12">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h3 className="text-base font-black tracking-tight text-forest-950 md:text-2xl">دنبال کدوم دسته‌ای؟</h3>
          <p className="mt-1 text-[11px] text-neutral-500">از مراقبت پوست تا عطر؛ هر قفسه یه رنگ خودشو داره</p>
        </div>
        <button className="flex items-center gap-0.5 text-xs font-bold text-primary-800 hover:underline" onClick={() => onCategoryClick("all")}>
          <span>همه‌ش رو ببین</span>
          <ArrowLeft size={13} />
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 pt-1 md:grid md:grid-cols-8 md:overflow-visible">
        {categories.map((cat, index) => (
          <motion.button
            key={cat.id}
            onClick={() => onCategoryClick(cat.id)}
            className="group flex min-w-[92px] flex-col items-center gap-2 md:min-w-0"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <span className={`flex h-[76px] w-[76px] items-center justify-center rounded-[1.7rem] bg-gradient-to-br ${tones[index % tones.length]} text-forest-950 shadow-[0_10px_22px_rgba(78,55,47,.08)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_16px_28px_rgba(78,55,47,.12)] md:h-auto md:w-full md:max-w-[104px] md:aspect-square`}>
              <CategoryIcon icon={cat.icon} size={30} className="text-forest-950" />
            </span>
            <span className="text-center text-[11px] font-bold leading-tight text-neutral-700 group-hover:text-forest-950">{cat.name}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
