"use client";

import { motion } from "framer-motion";
import { Category } from "@/store/useStore";
import { ArrowLeft } from "lucide-react";
import CategoryIcon from "@/components/CategoryIcon";

interface CategoryBarProps {
  categories: Category[];
  onCategoryClick: (categoryId: string) => void;
}

export default function CategoryBar({
  categories,
  onCategoryClick,
}: CategoryBarProps) {
  return (
    <section className="site-container mt-8 md:mt-12">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-base font-extrabold text-forest-950 tracking-tight md:text-2xl">
            دنبال کدوم دسته‌ای؟
          </h3>
          <p className="text-[10px] text-neutral-400">از مراقبت پوست تا عطر؛ همه‌چیز دم دسته</p>
        </div>
        <button
          className="text-xs text-emerald-800 font-bold flex items-center gap-0.5 hover:underline"
          onClick={() => onCategoryClick("all")}
        >
          <span>همه‌ش رو ببین</span>
          <ArrowLeft size={13} />
        </button>
      </div>

      {/* Horizontal Scroll Pill Chips */}
      <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 pt-1 md:grid md:grid-cols-8 md:overflow-visible">
        {categories.map((cat, index) => (
          <motion.button
            key={cat.id}
            onClick={() => onCategoryClick(cat.id)}
            className="flex flex-col items-center gap-2 min-w-[72px] group transition-all md:min-w-0"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            whileTap={{ scale: 0.92 }}
          >
            {/* Organic Shape / Circle with Icon */}
            <div className="w-16 h-16 rounded-[1.4rem] bg-gradient-to-br from-white to-sage-100 border border-sage-100 shadow-xs flex items-center justify-center text-forest-950 group-hover:-translate-y-1 group-hover:shadow-md transition-all md:w-full md:aspect-square md:max-w-[88px]">
              <CategoryIcon icon={cat.icon} size={28} className="text-forest-950" />
            </div>

            <span className="text-[10px] font-bold text-neutral-700 text-center leading-tight whitespace-nowrap group-hover:text-emerald-800">
              {cat.name}
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
