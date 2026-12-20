"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingBag, Plus, Minus, Trash2, Check } from "lucide-react";
import { Product, useStore } from "@/store/useStore";
import { formatPrice } from "@/data/seed";

export default function WishlistPage({ onProductClick }: { onProductClick: (product: Product) => void }) {
  const wishlist = useStore((state) => state.wishlist);
  const toggleWishlist = useStore((state) => state.toggleWishlist);
  const addToCart = useStore((state) => state.addToCart);
  const showToast = useStore((state) => state.showToast);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [added, setAdded] = useState<string | null>(null);

  const handleAdd = (product: Product) => {
    const requested = quantities[product.id] ?? 1;
    const accepted = addToCart({ product, quantity: requested, selectedVariants: {} });
    if (!accepted) {
      showToast("همه موجودی این کالا رو تو سبدت داری", "error");
      return;
    }
    setAdded(product.id);
    showToast(accepted === requested ? `${accepted.toLocaleString("fa-IR")} تا رفت تو سبدت` : `فقط ${accepted.toLocaleString("fa-IR")} تا مونده بود که به سبدت اضافه شد`, accepted === requested ? "success" : "info");
    setTimeout(() => setAdded(null), 1400);
  };

  if (!wishlist.length) {
    return (
      <div className="site-container flex min-h-[68vh] flex-col items-center justify-center py-16 text-center">
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-primary-100"><Heart size={40} className="text-primary-500" /></div>
        <h1 className="text-xl font-black text-forest-950">لیستت هنوز خالیه</h1>
        <p className="mt-3 max-w-xs text-xs leading-6 text-neutral-500">قلب کنار هر محصولی که چشمت رو گرفت بزن تا برای خرید بعدی گمش نکنی.</p>
      </div>
    );
  }

  return (
    <div className="site-container pb-10 pt-5 md:pt-8">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div><h1 className="text-xl font-black text-forest-950 md:text-3xl">اونایی که پسندیدی</h1><p className="mt-1 text-xs text-neutral-500 md:text-sm">همین‌جا تعدادش رو تنظیم کن و بفرست تو سبد</p></div>
        <span className="rounded-full bg-primary-100 px-3 py-1.5 text-xs font-black text-primary-700">{wishlist.length.toLocaleString("fa-IR")} کالا</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence>
          {wishlist.map((product) => {
            const isOut = product.stock <= 0;
            const quantity = Math.min(quantities[product.id] ?? 1, Math.max(1, product.stock));
            return (
              <motion.article layout key={product.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .95 }} className="flex gap-3 rounded-[1.6rem] border border-neutral-200/60 bg-white p-3 shadow-sm md:flex-col">
                <div className="relative shrink-0">
                  <button onClick={() => onProductClick(product)} className="h-32 w-28 overflow-hidden rounded-[1.2rem] bg-neutral-100 sm:h-36 sm:w-32 md:aspect-[4/3] md:h-auto md:w-full" aria-label={`مشاهده ${product.name}`}>
                    <img src={product.images[0] || "/product-placeholder.svg"} onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }} alt={product.name} className={`h-full w-full object-cover ${isOut ? "opacity-50 grayscale" : ""}`} />
                  </button>
                  <button onClick={() => { toggleWishlist(product); showToast("از پسندیده‌ها حذف شد", "info"); }} className="absolute left-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-400 shadow-sm hover:text-primary-600" aria-label={`حذف ${product.name} از پسندیده‌ها`}><Trash2 size={15} /></button>
                </div>
                <div className="flex min-w-0 flex-1 flex-col py-1 md:p-2">
                  <p className="truncate text-[9px] font-bold tracking-wider text-neutral-400" dir="ltr">{product.brand}</p>
                  <button onClick={() => onProductClick(product)} className="mt-1 text-right"><h2 className="line-clamp-2 text-xs font-bold leading-5 text-neutral-900 md:text-sm md:leading-6">{product.name}</h2></button>
                  <div className="mt-2">
                    {!isOut ? <p className="text-sm font-black text-forest-950">{formatPrice(product.discountPrice ?? product.price)}</p> : <p className="text-xs font-bold text-neutral-400">ناموجود</p>}
                    {product.stock > 0 && product.stock < 6 && <p className="mt-1 text-[10px] font-bold text-amber-700">فقط {product.stock.toLocaleString("fa-IR")} تا تو انبار مونده!</p>}
                  </div>
                  {!isOut && <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <div className="flex items-center rounded-full bg-neutral-100 p-1">
                      <button onClick={() => setQuantities((current) => ({ ...current, [product.id]: Math.max(1, quantity - 1) }))} disabled={quantity <= 1} className="flex h-8 w-8 items-center justify-center rounded-full bg-white disabled:opacity-35" aria-label="کاهش تعداد"><Minus size={13} /></button>
                      <span className="w-7 text-center text-xs font-black">{quantity.toLocaleString("fa-IR")}</span>
                      <button onClick={() => setQuantities((current) => ({ ...current, [product.id]: Math.min(product.stock, quantity + 1) }))} disabled={quantity >= product.stock} className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-950 text-white disabled:opacity-35" aria-label="افزایش تعداد"><Plus size={13} /></button>
                    </div>
                    <button onClick={() => handleAdd(product)} className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-bold text-white transition md:flex-none ${added === product.id ? "bg-primary-600" : "bg-forest-950 hover:bg-sage-700"}`}>
                      {added === product.id ? <Check size={14} /> : <ShoppingBag size={14} />}{added === product.id ? "اضافه شد" : "افزودن"}
                    </button>
                  </div>}
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
