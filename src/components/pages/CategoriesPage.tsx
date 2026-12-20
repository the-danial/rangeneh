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

            return (
              <motion.button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory(null);
                  onCategoryChange?.(cat.id, undefined);
                }}
                className={`relative rounded-3xl overflow-hidden p-4 text-right shadow-xs hover:shadow-md transition-all active:scale-95 flex flex-col justify-between border border-neutral-100/80 ${
                  isOffset ? "mt-5" : ""
                }`}
                style={{
                  background:
                    index % 4 === 0
                      ? "linear-gradient(135deg, #f4f6f4 0%, #cbd9ce 100%)"
                      : index % 4 === 1
                      ? "linear-gradient(135deg, #fdf4f6 0%, #f9d5de 100%)"
                      : index % 4 === 2
                      ? "linear-gradient(135deg, #faf7f2 0%, #e6dac8 100%)"
                      : "linear-gradient(135deg, #f0fdf4 0%, #bbf7d0 100%)",
                  minHeight: isOffset ? "165px" : "150px",
                }}
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
              >
                {/* Icon & Count */}
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-white/80 shadow-xs flex items-center justify-center text-forest-950">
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
            className="w-9 h-9 rounded-full bg-white border border-neutral-200/60 shadow-xs flex items-center justify-center text-neutral-700 active:scale-90"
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
                    : "bg-white border border-neutral-200/70 text-neutral-600 hover:border-neutral-300"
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
