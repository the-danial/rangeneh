"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Heart,
  Share2,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Check,
  ShieldCheck,
  Truck,
  ChevronDown,
  ChevronUp,
  Bell,
} from "lucide-react";
import { Product, useStore } from "@/store/useStore";
import { formatPrice, getDiscountPercent } from "@/data/seed";

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
}

type TabType = "details" | "usage" | "ingredients" | "reviews";

export default function ProductDetail({ product, onBack }: ProductDetailProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>("details");
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    product.variants.forEach((v) => {
      if (!init[v.name]) init[v.name] = v.id;
    });
    return init;
  });
  const [quantity, setQuantity] = useState(1);
  const [isFullDescExpanded, setIsFullDescExpanded] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);

  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const isInWishlist = useStore((s) => s.isInWishlist);
  const showToast = useStore((s) => s.showToast);

  const liked = isInWishlist(product.id);
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock < 6;
  const selectedSize = product.variants.find((variant) => variant.type === "size" && selectedVariants[variant.name] === variant.id) ?? product.variants.find((variant) => variant.type === "size");

  useEffect(() => {
    setQuantity((current) => Math.max(1, Math.min(current, Math.max(1, product.stock))));
  }, [product.stock]);

  // Group variants by type / name
  const variantGroups: Record<string, typeof product.variants> = {};
  product.variants.forEach((v) => {
    if (!variantGroups[v.name]) variantGroups[v.name] = [];
    variantGroups[v.name].push(v);
  });

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    const accepted = addToCart({ product, quantity, selectedVariants });

    if (!accepted) {
      showToast("همه موجودی این کالا رو تو سبدت داری", "error");
      return;
    }
    setAddedAnimation(true);
    showToast(accepted === quantity ? `${accepted.toLocaleString("fa-IR")} تا «${product.name}» رفت تو سبدت` : `فقط ${accepted.toLocaleString("fa-IR")} تا مونده بود که به سبدت اضافه شد`, accepted === quantity ? "success" : "info");
    setTimeout(() => setAddedAnimation(false), 1600);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/?product=${encodeURIComponent(product.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: product.shortDescription, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showToast("لینک محصول کپی شد", "info");
      } else {
        throw new Error("Sharing is unavailable");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") showToast("امکان اشتراک‌گذاری روی این مرورگر نیست", "error");
    }
  };

  return (
    <motion.div
      className="min-h-dvh bg-[#faf8f6] pb-36"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* ===== Sample 3 Top Navigation Bar ===== */}
      <div className="sticky top-0 z-30 liquid-glass safe-top px-4 py-3 flex items-center justify-between">
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center shadow-xs text-neutral-800 hover:bg-white transition-all active:scale-90"
          aria-label="بازگشت"
        >
          <ArrowRight size={20} />
        </button>

        <h2 className="text-sm font-bold text-neutral-900 tracking-tight">
          نگاه نزدیک‌تر
        </h2>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              toggleWishlist(product);
              showToast(liked ? "از علاقه‌مندی‌ها برداشته شد" : "رفت تو لیست علاقه‌مندی‌هات");
            }}
            className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center shadow-xs transition-all active:scale-90 hover:bg-white"
            aria-label="علاقه‌مندی"
          >
            <Heart
              size={18}
              className={liked ? "text-red-500 fill-red-500 heart-pulse" : "text-neutral-600"}
            />
          </button>
          <button
            onClick={handleShare}
            className="w-10 h-10 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center shadow-xs text-neutral-600 hover:bg-white transition-all active:scale-90"
            aria-label="اشتراک‌گذاری"
          >
            <Share2 size={16} />
          </button>
        </div>
      </div>

      {/* ===== Product layout ===== */}
      <div className="site-container lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:pt-6">
      <div className="px-4 pt-3 lg:sticky lg:top-24 lg:self-start lg:px-0 lg:pt-0">
        <div className="relative rounded-[2.25rem] overflow-hidden bg-gradient-to-b from-[#e5ece6] to-[#cbd9ce] shadow-sm aspect-[1/1] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeImageIndex}
              src={product.images[activeImageIndex] || product.images[0] || "/product-placeholder.svg"}
              onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }}
              alt={product.name}
              className="w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
            />
          </AnimatePresence>

          {/* Discount Tag */}
          {product.discountPrice && !isOutOfStock && (
            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black shadow-md">
              {getDiscountPercent(product.price, product.discountPrice)}٪ تخفیف ویژه
            </div>
          )}

          {/* Circular size tag (inspired by Sample 1: "59ml") */}
          {selectedSize && (
            <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-neutral-900/85 backdrop-blur-md text-white text-[11px] font-bold flex items-center justify-center shadow-lg border border-white/20">
              {selectedSize.value}
            </div>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-neutral-950/40 backdrop-blur-xs flex items-center justify-center">
              <span className="px-4 py-1.5 rounded-full bg-neutral-900 text-white text-xs font-bold shadow-lg">
                این کالا ناموجود است
              </span>
            </div>
          )}
        </div>

        {/* Gallery Dots & Thumbnails */}
        {product.images.length > 1 && (
          <div className="flex items-center justify-center gap-2.5 mt-3">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                className={`transition-all duration-300 rounded-full ${
                  i === activeImageIndex
                    ? "w-7 h-2 bg-emerald-700"
                    : "w-2 h-2 bg-neutral-300 hover:bg-neutral-400"
                }`}
                aria-label={`عکس ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* ===== Sample 3 Main Product Sheet ===== */}
      <div className="mt-4 px-5 lg:mt-0 lg:px-0 lg:pb-8">
        {/* Brand & Rating Header */}
        <div className="flex items-center justify-between">
          {product.brand && (
            <span className="text-[11px] font-extrabold text-emerald-800 tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-100/70">
              {product.brand}
            </span>
          )}
          <div className="flex items-center gap-1 text-xs font-bold text-neutral-700">
            <Star size={14} className="text-amber-500 fill-amber-500" />
            <span>{product.rating ?? 4.8}</span>
            <span className="text-neutral-400 font-normal">
              ({product.reviewCount ?? 120}+ نظر)
            </span>
          </div>
        </div>

        {/* Product Title & English Subtitle */}
        <div className="mt-2.5">
          <h1 className="text-xl font-black text-neutral-900 leading-snug">
            {product.name}
          </h1>
          {product.nameEn && (
            <p className="text-xs text-neutral-400 font-medium tracking-wide mt-0.5" dir="ltr">
              {product.nameEn}
            </p>
          )}
        </div>

        {/* Price Section */}
        <div className="mt-3.5 py-2.5 px-3.5 rounded-2xl bg-white border border-neutral-100 shadow-xs flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-500">قیمت محصول:</span>
          <div>
            {!isOutOfStock ? (
              <div className="text-left">
                {product.discountPrice ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black text-emerald-700">
                      {formatPrice(product.discountPrice)}
                    </span>
                    <span className="text-xs text-neutral-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                  </div>
                ) : (
                  <span className="text-lg font-black text-neutral-900">
                    {formatPrice(product.price)}
                  </span>
                )}

                {/* Requirement: if stock < 6, write remaining stock below price */}
                {isLowStock && (
                  <p className="text-[11px] font-bold text-amber-600 mt-0.5 flex items-center justify-end gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block animate-ping" />
                    عجله کن! فقط {product.stock} تا دیگه تو انبار مونده
                  </p>
                )}
              </div>
            ) : (
              /* Requirement: if out of stock, do NOT show price */
              <div className="text-left">
                <span className="text-sm font-bold text-rose-600">ناموجود</span>
                <p className="text-[10px] text-neutral-400 mt-0.5">فعلاً تموم شده</p>
              </div>
            )}
          </div>
        </div>

        {/* Variants Selector (Color swatches, Size pills, Codes) */}
        {Object.entries(variantGroups).length > 0 && (
          <div className="mt-4 space-y-3.5 pt-3 border-t border-neutral-200/60">
            {Object.entries(variantGroups).map(([groupName, variants]) => (
              <div key={groupName}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-neutral-700">
                    انتخاب {groupName}:
                  </span>
                  {selectedVariants[groupName] && (
                    <span className="text-[11px] text-neutral-400 font-medium">
                      {variants.find((v) => v.id === selectedVariants[groupName])?.value}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  {variants.map((v) => {
                    const isSelected = selectedVariants[groupName] === v.id;

                    if (v.type === "color") {
                      return (
                        <button
                          key={v.id}
                          onClick={() =>
                            setSelectedVariants((prev) => ({
                              ...prev,
                              [groupName]: v.id,
                            }))
                          }
                          className={`relative w-9 h-9 rounded-full transition-all duration-200 flex items-center justify-center ${
                            isSelected
                              ? "ring-2 ring-emerald-600 ring-offset-2 scale-110 shadow-sm"
                              : "border border-neutral-200 hover:scale-105"
                          }`}
                          style={{ backgroundColor: v.value }}
                          aria-label={v.value}
                        >
                          {isSelected && (
                            <Check
                              size={14}
                              className={
                                v.value === "#ffffff" || v.value === "#fbebd4"
                                  ? "text-neutral-900"
                                  : "text-white"
                              }
                            />
                          )}
                        </button>
                      );
                    }

                    return (
                      <button
                        key={v.id}
                        onClick={() =>
                          setSelectedVariants((prev) => ({
                            ...prev,
                            [groupName]: v.id,
                          }))
                        }
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? "bg-neutral-900 text-white shadow-sm"
                            : "bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400"
                        }`}
                      >
                        {v.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== Sample 3 Details / How to Use / Ingredients Tabs ===== */}
        <div className="mt-5 pt-3 border-t border-neutral-200/60">
          {/* Tab Headers with Sample 3 Underline */}
          <div className="flex items-center gap-6 border-b border-neutral-200/70 pb-1 overflow-x-auto hide-scrollbar">
            {[
              { id: "details", label: "درباره‌ش" },
              { id: "usage", label: "چطوری بزنیم؟" },
              { id: "ingredients", label: "تو ترکیبش چیه؟" },
              { id: "reviews", label: "بقیه چی گفتن؟" },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`relative pb-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    isActive ? "text-emerald-800" : "text-neutral-400 hover:text-neutral-600"
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="productTabIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-700 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content Body */}
          <div className="py-3 text-xs leading-6 text-neutral-600">
            {activeTab === "details" && (
              <div>
                <p className="font-medium text-neutral-800 mb-2">
                  {product.shortDescription}
                </p>

                {/* Collapsible Full Description as Requested */}
                {product.fullDescription && (
                  <div>
                    <AnimatePresence>
                      {isFullDescExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden text-neutral-500 pt-1"
                        >
                          <p>{product.fullDescription}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      onClick={() => setIsFullDescExpanded(!isFullDescExpanded)}
                      className="mt-2 text-emerald-800 font-bold flex items-center gap-1 hover:underline text-[11px]"
                    >
                      {isFullDescExpanded ? (
                        <>
                          کمتر نشون بده <ChevronUp size={14} />
                        </>
                      ) : (
                        <>
                          بقیه‌ش رو بخون <ChevronDown size={14} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "usage" && (
              <p className="text-neutral-700">
                {product.howToUse ||
                  "یه مقدار کم روی پوست تمیز بزن و آروم پخشش کن تا خوب جذب بشه."}
              </p>
            )}

            {activeTab === "ingredients" && (
              <p className="text-neutral-700">
                {product.ingredients ||
                  "عصاره‌های گیاهی، ویتامین E، هیالورونیک اسید و آبرسان‌های ملایم."}
              </p>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-white border border-neutral-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-neutral-900 text-[11px]">مریم ن.</span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={11} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-neutral-600 text-[11px]">
                    واقعاً سبکه و اصلاً پوست رو چرب نمی‌کنه؛ بوش هم خیلی ملایم و خوبه.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-white border border-neutral-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-neutral-900 text-[11px]">سارا ک.</span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={11} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-neutral-600 text-[11px]">
                    بسته‌بندی خیلی مرتب و سریع رسید دستم؛ مطمئنم باز هم از رنگنه می‌خرم.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-[10px] text-neutral-600">
          <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/70 border border-neutral-100">
            <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
            <span>خیالت از اصالتش راحت</span>
          </div>
          <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/70 border border-neutral-100">
            <Truck size={14} className="text-emerald-600 shrink-0" />
            <span>ارسال سریع به کل ایران</span>
          </div>
        </div>
      </div>
      </div>

      {/* ===== Sample 3 Bottom Liquid Glass Add to Cart Bar ===== */}
      {/* Requirement: Replaces bottom nav bar with liquid glass styling and quantity selector up to max stock */}
      <div className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
        <div className="mx-3 mb-3 rounded-[2rem] liquid-glass-nav p-2.5 shadow-2xl md:mx-auto md:max-w-[760px]">
          {!isOutOfStock ? (
            <div className="flex items-center gap-3">
              {/* Sample 3 Pill Quantity Stepper */}
              <div className="flex items-center bg-white/80 border border-neutral-200/70 rounded-full px-2 py-1 shadow-xs">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="w-7 h-7 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-700 disabled:opacity-30 active:scale-90 transition-all"
                  aria-label="کاهش تعداد"
                >
                  <Minus size={13} />
                </button>

                <span className="w-8 text-center text-xs font-black text-neutral-900">
                  {quantity}
                </span>

                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                  className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center disabled:opacity-30 active:scale-90 transition-all shadow-xs"
                  aria-label="افزایش تعداد"
                >
                  <Plus size={13} />
                </button>
              </div>

              {/* Sample 3 Wide Emerald Pill Add to Cart Button */}
              <motion.button
                onClick={handleAddToCart}
                className={`flex-1 py-3.5 px-4 rounded-full font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all duration-300 active:scale-95 ${
                  addedAnimation
                    ? "bg-emerald-700 text-white shadow-emerald-700/30"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/35"
                }`}
                whileTap={{ scale: 0.97 }}
              >
                <AnimatePresence mode="wait">
                  {addedAnimation ? (
                    <motion.span
                      key="added"
                      className="flex items-center gap-1.5"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                    >
                      <Check size={16} />
                      رفت تو سبدت
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      className="flex items-center gap-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <ShoppingBag size={15} />
                      <span>بنداز تو سبد</span>
                      <span className="w-1 h-1 rounded-full bg-white/50" />
                      <span className="font-black">
                        {formatPrice(
                          (product.discountPrice ?? product.price) * quantity
                        )}
                      </span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          ) : (
            /* Out of Stock Liquid Glass Bar */
            <div className="flex items-center justify-between px-2 py-1">
              <div>
                <span className="text-xs font-bold text-rose-600 block">
                  این یکی فعلاً تموم شده
                </span>
                <span className="text-[10px] text-neutral-400">
                  به‌محض اینکه شارژ بشه خبرت می‌کنیم
                </span>
              </div>
              <button
                onClick={() => showToast("باشه! شارژ شد بهت خبر می‌دیم", "info")}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-bold shadow-md hover:bg-neutral-800 transition-colors"
              >
                <Bell size={13} className="text-amber-300" />
                شارژ شد خبرم کن
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
