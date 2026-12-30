"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { Product, useStore } from "@/store/useStore";
import { formatPrice, getDiscountPercent } from "@/data/seed";

interface ProductCardProps {
  product: Product;
  index: number;
  onClick: (product: Product) => void;
  layout?: "grid" | "zigzag";
}

export default function ProductCard({ product, index, onClick, layout = "grid" }: ProductCardProps) {
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const liked = useStore((state) => state.isInWishlist(product.id));
  const addToCart = useStore((state) => state.addToCart);
  const showToast = useStore((state) => state.showToast);
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOut = product.stock <= 0;
  const isLow = product.stock > 0 && product.stock < 6;
  const hasDiscount = !!product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price;

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const handleQuickAdd = () => {
    const addedQuantity = addToCart({ product, quantity: 1, selectedVariants: {} });
    if (!addedQuantity) {
      showToast("همه موجودی این کالا تو سبدت هست", "error");
      return;
    }
    setAdded(true);
    showToast(`«${product.name}» افتاد تو سبدت`, "success");
    timerRef.current = setTimeout(() => setAdded(false), 1300);
  };

  return (
    <motion.article
      className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[1.55rem] border-[1.5px] border-[color:var(--card-border)] bg-[color:var(--surface)] shadow-[0_6px_20px_rgba(39,33,38,0.05),inset_0_1px_0_rgba(255,255,255,0.85)] transition duration-300 hover:-translate-y-1 hover:border-[color:var(--card-border-hover)] hover:shadow-[0_18px_38px_rgba(21,59,51,0.11)] ${layout === "zigzag" && index % 2 === 1 ? "mt-7 lg:mt-10" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * .045, .25), duration: .4 }}
    >
      <div className="relative aspect-[4/4.7] overflow-hidden border-b border-[#e4ddd1] bg-[color:var(--surface-stage)]">
        <button onClick={() => onClick(product)} className="block h-full w-full" aria-label={`مشاهده ${product.name}`}>
          <img
            src={product.images[0] || "/product-placeholder.svg"}
            alt={product.name}
            onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }}
            className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.045] ${isOut ? "opacity-50 grayscale" : ""}`}
            loading="lazy"
          />
        </button>
        <button
          onClick={() => {
            toggleWishlist(product);
            showToast(liked ? "از پسندیده‌ها برداشته شد" : "رفت تو لیست پسندیده‌هات", "info");
          }}
          className="absolute left-2.5 top-2.5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[color:var(--card-border)] bg-[color:var(--surface)]/90 shadow-sm backdrop-blur-md transition hover:scale-105 active:scale-90"
          aria-label={liked ? "حذف از پسندیده‌ها" : "افزودن به پسندیده‌ها"}
          aria-pressed={liked}
        >
          <Heart size={17} className={liked ? "heart-pulse fill-primary-600 text-primary-600" : "text-neutral-600"} />
        </button>
        {hasDiscount && !isOut && <span className="absolute right-2.5 top-2.5 rounded-full bg-primary-700 px-2.5 py-1 text-[10px] font-black text-white shadow-sm">{getDiscountPercent(product.price, product.discountPrice!).toLocaleString("fa-IR")}٪ آف</span>}
        {product.isNew && !hasDiscount && !isOut && <span className="absolute right-2.5 top-2.5 rounded-full bg-forest-950 px-2.5 py-1 text-[10px] font-bold text-white">تازه‌وارد</span>}
        {isOut && <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-charcoal-950/20"><span className="rounded-full bg-charcoal-950/85 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-sm">ناموجود</span></div>}
      </div>

      <div className="flex flex-1 flex-col p-3.5 md:p-4">
        {product.brand && <p className="mb-1 truncate text-[9px] font-bold tracking-wider text-neutral-400" dir="ltr">{product.brand}</p>}
        <button onClick={() => onClick(product)} className="text-right">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-[12px] font-bold leading-5 text-neutral-900 transition-colors group-hover:text-primary-700 md:text-sm md:leading-6">{product.name}</h3>
        </button>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="min-w-0">
            {!isOut ? (
              <>
                <div className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-[13px] font-black text-forest-950 md:text-[15px]">{formatPrice(hasDiscount ? product.discountPrice! : product.price)}</span>
                  {hasDiscount && <span className="text-[9px] text-neutral-400 line-through md:text-[10px]">{formatPrice(product.price)}</span>}
                </div>
                {isLow && <p className="mt-1 text-[9px] font-bold leading-4 text-amber-700 md:text-[10px]">فقط {product.stock.toLocaleString("fa-IR")} تا تو انبار مونده!</p>}
              </>
            ) : <span className="text-xs font-bold text-neutral-400">ناموجود</span>}
          </div>
          {!isOut && (
            <button onClick={handleQuickAdd} className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition active:scale-90 md:h-11 md:w-11 ${added ? "bg-primary-600" : "bg-forest-950 hover:bg-sage-700"}`} aria-label={`افزودن ${product.name} به سبد خرید`}>
              {added ? <Check size={17} /> : <ShoppingBag size={16} />}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
