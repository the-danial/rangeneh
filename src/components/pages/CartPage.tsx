"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, Trash2, ShoppingBag, Tag, CreditCard, Truck, Gift, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { useStore, Order, getCartLineId } from "@/store/useStore";
import { formatPrice } from "@/data/seed";
import AppDialog from "@/components/ui/AppDialog";

const FREE_SHIPPING = 2000000;
const SHIPPING_COST = 65000;
const GIFT_BOX_PRICE = 45000;

function isDiscountExpired(expiresAt?: string) {
  if (!expiresAt) return false;
  const end = new Date(`${expiresAt}T23:59:59`).getTime();
  return Number.isFinite(end) && end < Date.now();
}

export default function CartPage({ onBack, onProductClick }: { onBack: () => void; onProductClick: (productId: string) => void }) {
  const cart = useStore((state) => state.cart);
  const products = useStore((state) => state.products);
  const discountCodes = useStore((state) => state.discountCodes);
  const user = useStore((state) => state.user);
  const updateCartQuantity = useStore((state) => state.updateCartQuantity);
  const removeFromCart = useStore((state) => state.removeFromCart);
  const clearCart = useStore((state) => state.clearCart);
  const addOrder = useStore((state) => state.addOrder);
  const showToast = useStore((state) => state.showToast);

  const [promoCode, setPromoCode] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [giftBox, setGiftBox] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [payment, setPayment] = useState("saman");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!checkoutOpen || !user || user.isGuest) return;
    setFullName((current) => current || user.name || "");
    setPhone((current) => current || user.phone || "");
  }, [checkoutOpen, user]);

  const lines = useMemo(() => cart.map((item) => {
    const product = products.find((candidate) => candidate.id === item.product.id) ?? item.product;
    const variantText = Object.entries(item.selectedVariants ?? {}).map(([name, variantId]) => {
      const variant = item.product.variants.find((candidate) => candidate.id === variantId);
      return variant ? `${name}: ${variant.value}` : "";
    }).filter(Boolean).join("، ");
    return { ...item, product, lineId: getCartLineId(item), variantText, price: product.discountPrice ?? product.price };
  }), [cart, products]);

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);

  const activePromo = useMemo(() => {
    if (!appliedCode) return null;
    return discountCodes.find(
      (item) => item.code.toUpperCase() === appliedCode.toUpperCase() && item.isActive && !isDiscountExpired(item.expiresAt)
    ) ?? null;
  }, [appliedCode, discountCodes]);

  const promoMinMet = !activePromo?.minOrderAmount || subtotal >= activePromo.minOrderAmount;

  const discount = useMemo(() => {
    if (!activePromo || !promoMinMet || subtotal <= 0) return 0;
    if (activePromo.type === "percent") {
      const raw = Math.round((subtotal * activePromo.value) / 100);
      const capped = activePromo.maxDiscountAmount ? Math.min(raw, activePromo.maxDiscountAmount) : raw;
      return Math.min(capped, subtotal);
    }
    return Math.min(activePromo.value, subtotal);
  }, [activePromo, promoMinMet, subtotal]);

  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_COST;
  const total = Math.max(0, subtotal - discount) + shipping + (giftBox ? GIFT_BOX_PRICE : 0);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);
  const shippingFields = [
    { label: "نام و نام‌خانوادگی", name: "fullName", value: fullName, setValue: setFullName, type: "text", autoComplete: "name" },
    { label: "شماره تماس", name: "phone", value: phone, setValue: setPhone, type: "tel", autoComplete: "tel" },
    { label: "استان", name: "province", value: province, setValue: setProvince, type: "text", autoComplete: "address-level1" },
    { label: "شهر", name: "city", value: city, setValue: setCity, type: "text", autoComplete: "address-level2" },
  ];

  const applyPromo = () => {
    const code = promoCode.trim().toLocaleUpperCase("en-US");
    if (!code) {
      showToast("اول کد تخفیف رو بنویس", "info");
      return;
    }
    const found = discountCodes.find((item) => item.code.toUpperCase() === code);
    if (!found) {
      showToast("این کد تخفیف پیدا نشد", "error");
      return;
    }
    if (!found.isActive) {
      showToast("این کد تخفیف فعلاً غیرفعاله", "error");
      return;
    }
    if (isDiscountExpired(found.expiresAt)) {
      showToast("مهلت استفاده از این کد تخفیف تموم شده", "error");
      return;
    }
    if (found.minOrderAmount && subtotal < found.minOrderAmount) {
      showToast(`این کد برای خریدهای بالای ${formatPrice(found.minOrderAmount)} فعاله`, "error");
      return;
    }
    setAppliedCode(found.code);
    showToast(
      found.type === "percent"
        ? `کد ${found.code} با ${found.value.toLocaleString("fa-IR")}٪ تخفیف روی سبدت نشست`
        : `کد ${found.code} به مبلغ ${formatPrice(found.value)} کم شد`,
      "success"
    );
  };

  const completeOrder = async () => {
    if (submitting) return;
    const toAscii = (value: string) => value
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
    const phoneDigits = toAscii(phone).replace(/\D/g, "");
    const postalDigits = toAscii(postalCode).replace(/\D/g, "");
    if (fullName.trim().length < 3 || !/^(?:98|0)?9\d{9}$/.test(phoneDigits) || province.trim().length < 2 || city.trim().length < 2 || address.trim().length < 8) {
      showToast("اسم، شماره موبایل معتبر و آدرس کامل رو بنویس تا سفارشت ثبت بشه", "error");
      return;
    }
    if (!/^\d{10}$/.test(postalDigits)) {
      showToast("کد پستی باید دقیقاً ۱۰ رقم باشه", "error");
      return;
    }
    setSubmitting(true);
    const paymentMethod = payment === "saman" ? "درگاه نمایشی سامان" : payment === "mellat" ? "درگاه نمایشی ملت" : payment === "zarinpal" ? "درگاه نمایشی زرین‌پال" : "پرداخت نقدی موقع تحویل";
    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `RNG-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeStyle: "short" }).format(new Date()),
      items: lines,
      totalAmount: subtotal,
      discountAmount: discount,
      giftBox,
      giftBoxPrice: giftBox ? GIFT_BOX_PRICE : 0,
      shippingAmount: shipping,
      finalAmount: total,
      shippingAddress: { fullName: fullName.trim(), phone: phone.trim(), province: province.trim(), city: city.trim(), address: address.trim(), postalCode: postalDigits },
      notes: notes.trim(),
      paymentMethod,
      status: payment === "cod" ? "pending" : "processing",
    };
    const success = addOrder(order);
    if (!success) {
      setSubmitting(false);
      showToast("موجودی بعضی کالاها تغییر کرده؛ سبدت رو یه نگاه بنداز", "error");
      return;
    }
    const signedIn = Boolean(user && !user.isGuest);
    if (signedIn) {
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: order.id,
            orderNumber: order.orderNumber,
            items: lines.map((line) => ({
              productId: line.product.id,
              name: line.product.name,
              image: line.product.images[0],
              quantity: line.quantity,
              unitPrice: line.price,
              variantText: line.variantText,
            })),
            totalAmount: subtotal,
            discountAmount: discount,
            giftBox,
            giftBoxPrice: giftBox ? GIFT_BOX_PRICE : 0,
            shippingAmount: shipping,
            finalAmount: total,
            shippingAddress: order.shippingAddress,
            notes: notes.trim(),
            paymentMethod,
            status: order.status,
          }),
        });
        if (!response.ok && response.status !== 409) {
          showToast("سفارش ثبت شد، ولی ذخیره در حسابت انجام نشد. بعداً از پروفایل چک کن", "info");
        }
      } catch {
        showToast("سفارش ثبت شد، ولی اتصال به حسابت برقرار نشد", "info");
      }
    }
    setSubmitting(false);
    setCheckoutOpen(false);
    setCompletedOrder(order);
  };

  if (!lines.length && !completedOrder) {
    return <div className="site-container min-h-[70dvh] py-6"><button onClick={onBack} className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm" aria-label="بازگشت"><ArrowRight size={19} /></button><div className="flex min-h-[55dvh] flex-col items-center justify-center text-center"><div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-sage-100"><ShoppingBag size={42} className="text-sage-700" /></div><h1 className="text-xl font-black text-forest-950">سبدت هنوز خالیه</h1><p className="mt-3 max-w-xs text-xs leading-6 text-neutral-500">یه چرخی تو قفسه‌ها بزن؛ مطمئنم چند تا چیز باحال پیدا می‌کنی.</p><button onClick={onBack} className="mt-6 min-h-11 rounded-full bg-forest-950 px-6 text-xs font-bold text-white">برگردیم تو فروشگاه</button></div></div>;
  }

  return (
    <div className="min-h-dvh pb-36">
      <header className="sticky top-0 z-30 border-b border-white/60 liquid-glass safe-top"><div className="site-container flex min-h-16 items-center justify-between py-2"><div className="flex items-center gap-3"><button onClick={onBack} className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm" aria-label="بازگشت"><ArrowRight size={18} /></button><div><h1 className="font-black text-forest-950">سبد خریدت</h1><p className="text-[10px] text-neutral-400">{lines.reduce((sum, line) => sum + line.quantity, 0).toLocaleString("fa-IR")} تا کالا</p></div></div><button onClick={() => { clearCart(); setAppliedCode(""); showToast("سبد خرید خالی شد", "info"); }} className="text-xs font-bold text-primary-700">خالی کردن سبد</button></div></header>

      <div className="site-container grid items-start gap-6 pt-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <section className="rounded-2xl border border-white/70 bg-[color:var(--surface)] p-4 shadow-sm" aria-label="پیشرفت ارسال رایگان">
            <div className="mb-2 flex items-center justify-between text-xs"><span className="flex items-center gap-2 font-bold text-neutral-700"><Truck size={15} className="text-sage-700" />{shipping ? `فقط ${formatPrice(FREE_SHIPPING - subtotal)} دیگه تا ارسال رایگان مونده` : "ایول! ارسال این سفارشت رایگان شد"}</span><span className="text-neutral-400">{Math.round(progress).toLocaleString("fa-IR")}٪</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-neutral-100"><motion.div className="h-full rounded-full bg-forest-950" initial={{ width: 0 }} animate={{ width: `${progress}%` }} /></div>
          </section>

          <div className="mt-4 space-y-3">
            <AnimatePresence>
              {lines.map((line) => {
                const sameProductQuantity = lines.filter((candidate) => candidate.product.id === line.product.id).reduce((sum, candidate) => sum + candidate.quantity, 0);
                return <motion.article layout key={line.lineId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="flex gap-3 rounded-2xl border border-white/70 bg-[color:var(--surface)] p-3 shadow-sm">
                  <button onClick={() => onProductClick(line.product.id)} className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-24" aria-label={`مشاهده ${line.product.name}`}><img src={line.product.images[0] || "/product-placeholder.svg"} onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }} alt="" className="h-full w-full object-cover" /></button>
                  <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><button onClick={() => onProductClick(line.product.id)} className="text-right"><h2 className="line-clamp-2 text-xs font-bold leading-5 text-neutral-900 md:text-sm">{line.product.name}</h2></button><button onClick={() => { removeFromCart(line.lineId); showToast("از سبد برداشته شد", "info"); }} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-neutral-300 hover:bg-primary-50 hover:text-primary-700" aria-label={`حذف ${line.product.name}`}><Trash2 size={14} /></button></div>{line.variantText && <p className="mt-1 text-[10px] text-neutral-500">{line.variantText}</p>}<div className="mt-3 flex items-center justify-between gap-2"><div className="flex items-center rounded-full bg-neutral-100 p-1"><button onClick={() => updateCartQuantity(line.lineId, line.quantity - 1)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white" aria-label="کاهش تعداد">{line.quantity === 1 ? <Trash2 size={12} className="text-primary-700" /> : <Minus size={12} />}</button><span className="w-7 text-center text-xs font-black">{line.quantity.toLocaleString("fa-IR")}</span><button onClick={() => updateCartQuantity(line.lineId, line.quantity + 1)} disabled={sameProductQuantity >= line.product.stock} className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-950 text-white disabled:opacity-30" aria-label="افزایش تعداد"><Plus size={12} /></button></div><span className="text-xs font-black text-forest-950">{formatPrice(line.price * line.quantity)}</span></div></div>
                </motion.article>;
              })}
            </AnimatePresence>
          </div>
        </div>

        <aside className="rounded-[1.8rem] border border-white/70 bg-[color:var(--surface)] p-5 shadow-sm lg:sticky lg:top-5">
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#faf6f0] p-3 cursor-pointer"><span className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-nude-700"><Gift size={18} /></span><span><span className="block text-xs font-bold text-neutral-900">بسته‌بندی کادویی</span><span className="mt-1 block text-[10px] text-neutral-500">جعبه شیک، روبان و کارت کوچیک</span></span></span><input type="checkbox" checked={giftBox} onChange={(event) => setGiftBox(event.target.checked)} className="h-5 w-5 accent-[#426553]" aria-label="افزودن بسته‌بندی هدیه‌ای" /></label>
          <div className="mt-4 flex gap-2"><div className="relative flex-1"><Tag size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" /><input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applyPromo(); } }} placeholder="کد تخفیف داری؟ اینجا بزن" className="h-11 w-full rounded-xl border border-neutral-200 pr-9 pl-3 text-xs outline-none focus:border-forest-950" aria-label="کد تخفیف" /></div><button onClick={applyPromo} className="min-w-[72px] rounded-xl bg-charcoal-950 px-3 text-xs font-bold text-white">اعمال</button></div>
          {activePromo && !promoMinMet && activePromo.minOrderAmount && (
            <p className="mt-2 text-[10px] font-bold text-amber-700">
              کد {activePromo.code} برای سبدهای بالای {formatPrice(activePromo.minOrderAmount)} اعمال میشه.
            </p>
          )}
          <dl className="mt-5 space-y-3 text-xs text-neutral-600"><div className="flex justify-between"><dt>جمع کالاها</dt><dd className="font-bold text-neutral-900">{formatPrice(subtotal)}</dd></div>{discount > 0 && activePromo && <div className="flex items-center justify-between text-primary-700"><dt className="flex items-center gap-1.5"><span>تخفیف {activePromo.code}</span><button onClick={() => { setAppliedCode(""); setPromoCode(""); showToast("کد تخفیف برداشته شد", "info"); }} className="rounded-full bg-primary-50 p-0.5 text-primary-700 hover:bg-primary-100" aria-label="حذف کد تخفیف"><X size={11} /></button></dt><dd className="font-bold">−{formatPrice(discount)}</dd></div>}{giftBox && <div className="flex justify-between"><dt>بسته‌بندی کادویی</dt><dd className="font-bold">+{formatPrice(GIFT_BOX_PRICE)}</dd></div>}<div className="flex justify-between"><dt>هزینه ارسال</dt><dd className="font-bold">{shipping ? formatPrice(shipping) : "رایگان"}</dd></div><div className="flex justify-between border-t border-neutral-100 pt-3 text-sm font-black text-forest-950"><dt>مبلغ نهایی</dt><dd>{formatPrice(total)}</dd></div></dl>
          <button onClick={() => setCheckoutOpen(true)} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-950 text-sm font-bold text-white transition hover:bg-sage-800"><CreditCard size={18} /> ثبت سفارش نمایشی</button>
          <p className="mt-3 text-center text-[10px] leading-5 text-neutral-400">این نسخه نمایشیه و فعلاً پولی از حسابت کم نمیشه.</p>
        </aside>
      </div>

      <AppDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        title="بسته کجا بیاد؟"
        description="اطلاعات تحویل سفارش رو وارد کن."
      >
        <form onSubmit={(event) => { event.preventDefault(); completeOrder(); }}>
          {(!user || user.isGuest) && (
            <div className="mb-3 flex items-center justify-between rounded-xl bg-sage-50/80 px-3 py-2 text-[11px] text-neutral-600">
              <span>با حساب کاربری اطلاعاتت سریع‌تر پر می‌شه</span>
              <Link href="/login" className="font-bold text-primary-700 hover:underline">ورود به حساب</Link>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {shippingFields.map(({ label, name, value, setValue, type, autoComplete }) => (
              <label key={name} className="text-[11px] font-bold text-neutral-500">
                {label}
                <input name={name} type={type} value={value} autoComplete={autoComplete} onChange={(event) => setValue(event.target.value)} className="mt-1 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-xs font-normal text-neutral-900 outline-none focus:border-forest-950" required />
              </label>
            ))}
            <label className="text-[11px] font-bold text-neutral-500 sm:col-span-2">
              آدرس دقیق
              <textarea name="address" autoComplete="street-address" value={address} onChange={(event) => setAddress(event.target.value)} rows={3} className="mt-1 w-full resize-none rounded-xl border border-neutral-200 bg-white p-3 text-xs font-normal text-neutral-900 outline-none focus:border-forest-950" required />
            </label>
            <label className="text-[11px] font-bold text-neutral-500">
              کد پستی
              <input name="postalCode" inputMode="numeric" autoComplete="postal-code" value={postalCode} onChange={(event) => setPostalCode(event.target.value)} placeholder="۱۰ رقم، بدون خط تیره" className="mt-1 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-xs font-normal text-neutral-900 outline-none focus:border-forest-950" required />
            </label>
            <label className="text-[11px] font-bold text-neutral-500">
              توضیحات (اختیاری)
              <input name="notes" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={500} placeholder="مثلاً زنگ واحد ۳، یا تحویل عصر" className="mt-1 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-xs font-normal text-neutral-900 outline-none focus:border-forest-950" />
            </label>
          </div>
          <fieldset className="mt-5 space-y-2">
            <legend className="mb-2 text-xs font-bold text-neutral-800">روش پرداخت نمایشی</legend>
            {[["saman", "درگاه سامان"], ["mellat", "درگاه ملت"], ["zarinpal", "زرین‌پال"], ["cod", "پرداخت نقدی موقع تحویل"]].map(([id, label]) => (
              <label key={id} className={`flex min-h-12 cursor-pointer items-center justify-between rounded-xl border px-3 text-xs font-bold ${payment === id ? "border-forest-950 bg-sage-50" : "border-neutral-200 bg-white"}`}>
                <span>{label}</span>
                <input type="radio" name="payment" checked={payment === id} onChange={() => setPayment(id)} className="accent-[#153b33]" />
              </label>
            ))}
          </fieldset>
          <button type="submit" disabled={submitting} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest-950 text-sm font-bold text-white disabled:opacity-60">
            <ShieldCheck size={18} /> {submitting ? "در حال ثبت…" : `ثبت سفارش (${formatPrice(total)})`}
          </button>
        </form>
      </AppDialog>

      <AppDialog
        open={!!completedOrder}
        onOpenChange={(open) => {
          if (!open) {
            setCompletedOrder(null);
            onBack();
          }
        }}
        title="سفارشت ثبت شد"
      >
        {completedOrder && (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sage-100 text-sage-700"><CheckCircle2 size={35} /></div>
            <p className="text-xs text-neutral-500">شماره سفارش: <span className="font-mono font-bold text-neutral-800">{completedOrder.orderNumber}</span></p>
            <div className="mt-4 space-y-2 rounded-2xl bg-neutral-50 p-4 text-right text-xs text-neutral-600">
              <p className="flex justify-between"><span>گیرنده</span><span className="font-bold text-neutral-900">{completedOrder.shippingAddress.fullName}</span></p>
              <p className="flex justify-between"><span>مبلغ نهایی</span><span className="font-bold text-forest-950">{formatPrice(completedOrder.finalAmount)}</span></p>
              <p className="flex justify-between"><span>روش پرداخت</span><span className="font-bold text-neutral-900">{completedOrder.paymentMethod}</span></p>
            </div>
            <p className="mt-4 text-[11px] leading-6 text-neutral-400">این رسید برای تست و نمایشه و پرداخت بانکی انجام نشده. سفارشت رو می‌تونی تو پنل مدیریت ببینی.</p>
            <button onClick={() => { setCompletedOrder(null); onBack(); }} className="mt-5 min-h-12 w-full rounded-full bg-forest-950 text-xs font-bold text-white">برگردیم تو فروشگاه</button>
          </div>
        )}
      </AppDialog>
    </div>
  );
}
