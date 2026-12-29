"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpDown, Package } from "lucide-react";
import { Product, Category } from "@/store/useStore";
import ProductCard from "@/components/ProductCard";
import CategoryIcon from "@/components/CategoryIcon";

interface CategoriesPageProps {
  categories: Category[];
  products: Product[];
  onProductClick: (product: Product) => void;
  initialCategory?: string;
  initialSubcategory?: string;
  onCategoryChange?: (categoryId?: string, subcategoryId?: string) => void;
}

type SortOption = "newest" | "popular" | "price-asc" | "price-desc";

export default function CategoriesPage({
  categories,
  products,
  onProductClick,
  initialCategory,
  initialSubcategory,
  onCategoryChange,
}: CategoriesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory ?? null
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    initialSubcategory ?? null
  );
  const [sortOption, setSortOption] = useState<SortOption>("newest");

  const currentCategory = categories.find((c) => c.id === selectedCategory);

  // Filter products by selected category and subcategory
  let filteredProducts = products.filter((p) => {
    if (!selectedCategory) return true;
    if (selectedSubcategory) return p.subcategory === selectedSubcategory;
    return p.category === selectedCategory;
  });

  // Sort products
  filteredProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === "newest") {
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sortOption === "popular") {
      return (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
    }
    if (sortOption === "price-asc") {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;
      return priceA - priceB;
    }
    if (sortOption === "price-desc") {
      const priceA = a.discountPrice ?? a.price;
      const priceB = b.discountPrice ?? b.price;
      return priceB - priceA;
    }
    return 0;
  });

  /* ================= 1. ALL CATEGORIES LISTING ================= */
  if (!selectedCategory) {
    return (
      <div className="site-container pt-5 pb-10 md:pt-8">
        <div className="mb-5">
          <h2 className="text-xl font-black text-neutral-900 tracking-tight">
            قفسه‌های رنگنه
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            هر چی برای مراقبت و آرایش می‌خوای، مرتب و سر جاش
          </p>
        </div>

        {/* Categories listed in Staggered / Zigzag Grid */}
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {categories.map((cat, index) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const isOffset = index % 2 === 1;
            const palettes = [
              "linear-gradient(145deg, #e7f0e8 0%, #b7cfc0 100%)",
              "linear-gradient(145deg, #fbe7ec 0%, #efc0cd 100%)",
              "linear-gradient(145deg, #f6eee4 0%, #e2c9ad 100%)",
              "linear-gradient(145deg, #eee7f6 0%, #d4c4e6 100%)",
            ];

            return (
              <motion.button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory(null);
                  onCategoryChange?.(cat.id, undefined);
                }}
                className={`relative flex flex-col justify-between overflow-hidden rounded-[1.7rem] border border-white/50 p-4 text-right shadow-[0_12px_28px_rgba(78,55,47,.07)] transition-all hover:-translate-y-1 hover:shadow-md active:scale-[.98] ${
                  isOffset ? "mt-5" : ""
                }`}
                style={{
                  background: palettes[index % palettes.length],
                  minHeight: isOffset ? "178px" : "160px",
                }}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
              >
                {/* Icon & Count */}
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:var(--surface)]/85 text-forest-950 shadow-sm">
                    <CategoryIcon icon={cat.icon} size={22} />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/70 backdrop-blur-xs text-neutral-700 shadow-xs">
                    {count} کالا
                  </span>
                </div>

                {/* Names */}
                <div className="mt-3">
                  <h4 className="text-sm font-black text-neutral-900 leading-snug">
                    {cat.name}
                  </h4>
                  <p className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider mt-0.5" dir="ltr">
                    {cat.nameEn}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ================= 2. CATEGORY PRODUCTS VIEW ================= */
  return (
    <div className="pb-10">
      {/* Top Header: Back to Categories list + Title */}
      <div className="site-container pt-5 flex items-center justify-between mb-4 md:pt-8">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setSelectedCategory(null);
              setSelectedSubcategory(null);
              onCategoryChange?.(undefined, undefined);
            }}
            className="w-9 h-9 rounded-full bg-[color:var(--surface)] border border-neutral-200/60 shadow-xs flex items-center justify-center text-neutral-700 active:scale-90"
            aria-label="بازگشت به دسته‌ها"
          >
            <ArrowRight size={18} />
          </button>
          <div>
            <h2 className="text-base font-black text-neutral-900 flex items-center gap-2">
              <CategoryIcon icon={currentCategory?.icon ?? "general"} size={20} className="text-forest-950" />
              <span>{currentCategory?.name}</span>
            </h2>
            <p className="text-[10px] text-neutral-400">
              {filteredProducts.length} محصول موجود
            </p>
          </div>
        </div>
      </div>

      {/* Requirement: Top Switcher between Main Categories */}
      <div className="site-container mb-4">
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 pt-0.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory(null);
                  onCategoryChange?.(cat.id, undefined);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                  isSelected
                    ? "bg-neutral-900 text-white shadow-sm"
                    : "bg-[color:var(--surface)] border border-neutral-200/70 text-neutral-600 hover:border-neutral-300"
                }`}
              >
                <CategoryIcon icon={cat.icon} size={15} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subcategory Pills Filter */}
      {currentCategory?.subcategories && currentCategory.subcategories.length > 0 && (
        <div className="site-container mb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
            <button
              onClick={() => { setSelectedSubcategory(null); onCategoryChange?.(selectedCategory ?? undefined, undefined); }}
              className={`px-3 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                !selectedSubcategory
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70"
              }`}
            >
              همه موارد
            </button>
            {currentCategory.subcategories.map((sub) => {
              const isSelected = selectedSubcategory === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => { setSelectedSubcategory(sub.id); onCategoryChange?.(selectedCategory ?? undefined, sub.id); }}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                    isSelected
                      ? "bg-emerald-700 text-white shadow-xs"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70"
                  }`}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sort Bar */}
      <div className="site-container mb-5 flex items-center justify-between gap-3 text-xs text-neutral-500">
        <div className="flex items-center gap-1">
          <ArrowUpDown size={12} className="text-neutral-400" />
          <span className="text-[11px] font-bold text-neutral-700">مرتب‌سازی:</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
          {[
            { id: "newest", label: "جدیدترین" },
            { id: "popular", label: "پرفروش‌ترین" },
            { id: "price-asc", label: "ارزان‌ترین" },
            { id: "price-desc", label: "گران‌ترین" },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSortOption(opt.id as SortOption)}
              className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-colors ${
                sortOption === opt.id
                  ? "text-emerald-800 bg-emerald-100/70"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Requirement: Products listed in NON-ALIGNED / ZIGZAG (Z pattern) */}
      <div className="site-container">
        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onClick={onProductClick}
                layout="zigzag"
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-6">
            <Package size={42} className="mx-auto mb-3 text-neutral-300" />
            <h4 className="text-sm font-bold text-neutral-800">
              این قفسه فعلاً خالیه
            </h4>
            <p className="text-xs text-neutral-400 mt-1">
              شاید تو زیردسته‌های بغلش همون چیزی که دنبالشی پیدا بشه
            </p>
            <button
              onClick={() => { setSelectedSubcategory(null); onCategoryChange?.(selectedCategory ?? undefined, undefined); }}
              className="mt-4 px-4 py-2 rounded-full bg-neutral-900 text-white text-xs font-bold"
            >
              همه محصولات این دسته
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
