"use client";

import { Product } from "@/store/useStore";
import ProductCard from "@/components/ProductCard";
import { ArrowLeft } from "lucide-react";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  onProductClick: (product: Product) => void;
  layout?: "grid" | "zigzag";
  showViewAll?: boolean;
  onViewAll?: () => void;
  badge?: string;
}

export default function ProductSection({
  title,
  subtitle,
  products,
  onProductClick,
  layout = "grid",
  showViewAll = false,
  onViewAll,
  badge,
}: ProductSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="site-container mt-9 md:mt-14">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-extrabold text-forest-950 tracking-tight md:text-2xl">
              {title}
            </h3>
            {badge && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[11px] text-neutral-500 mt-1 md:text-sm">{subtitle}</p>
          )}
        </div>

        {showViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-emerald-800 font-bold flex items-center gap-0.5 hover:underline"
          >
            <span>بیشتر</span>
            <ArrowLeft size={13} />
          </button>
        )}
      </div>

      {/* Grid: Non-aligned / Zigzag or regular 2-column */}
      <div className="product-grid">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            index={index}
            onClick={onProductClick}
            layout={layout}
          />
        ))}
      </div>
    </section>
  );
}
