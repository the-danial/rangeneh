"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2, LogOut, Package, Pencil } from "lucide-react";
import { mapAuthUserToStoreUser, type ApiAuthUser } from "@/components/Providers";
import { useStore } from "@/store/useStore";
import { formatPrice } from "@/data/seed";

interface ProfileOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: { productId: string; name: string; image?: string; quantity: number; unitPrice: number; variantText?: string }[];
  finalAmount: number;
  shippingAddress: { fullName: string; city: string; address: string; postalCode: string };
  notes: string;
  paymentMethod: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
}

const FILTERS = [
  { id: "all", label: "همه" },
  { id: "shipped", label: "در حال ارسال" },
  { id: "delivered", label: "تحویل‌شده" },
  { id: "cancelled", label: "لغو شده" },
] as const;

const STATUS_LABEL: Record<ProfileOrder["status"], string> = {
  pending: "در انتظار",
  processing: "در حال آماده‌سازی",
  shipped: "در حال ارسال",
  delivered: "تحویل داده شده",
  cancelled: "لغو شده",
};

const STATUS_TONE: Record<ProfileOrder["status"], string> = {
  pending: "bg-nude-100 text-nude-800",
  processing: "bg-sage-100 text-sage-800",
  shipped: "bg-[#efe4c8] text-[#6d5420]",
  delivered: "bg-forest-950 text-white",
  cancelled: "bg-primary-100 text-primary-800",
};

function formatWhen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function ProfilePage({ initialUser }: { initialUser: ApiAuthUser | null }) {
  const setUser = useStore((state) => state.setUser);
  const showToast = useStore((state) => state.showToast);
  const [user, setLocalUser] = useState(initialUser);
  const [orders, setOrders] = useState<ProfileOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(Boolean(initialUser));
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({
    name: initialUser?.name ?? "",
    username: initialUser?.username ?? "",
    email: initialUser?.email ?? "",
    phone: initialUser?.phone ?? "",
  });

  useEffect(() => {
    if (!initialUser) return;
    setUser(mapAuthUserToStoreUser(initialUser));
    let active = true;
    fetch("/api/orders", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { orders?: ProfileOrder[] } | null) => {
        if (active) setOrders(data?.orders ?? []);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoadingOrders(false);
      });
    return () => {
      active = false;
    };
  }, [initialUser, setUser]);

  const visible = useMemo(
    () => (filter === "all" ? orders : orders.filter((order) => order.status === filter)),
    [filter, orders]
  );

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = (await res.json().catch(() => ({}))) as { user?: ApiAuthUser; message?: string };
      if (!res.ok || !data.user) {
        showToast(data.message || "ذخیره مشخصات انجام نشد", "error");
        return;
      }
      setLocalUser(data.user);
      setUser(mapAuthUserToStoreUser(data.user));
      setDraft({
        name: data.user.name,
        username: data.user.username ?? "",
        email: data.user.email ?? "",
        phone: data.user.phone ?? "",
      });
      setEditing(false);
      showToast("مشخصاتت ذخیره شد", "success");
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  };

  if (!user) {
    return (
      <main className="site-container flex min-h-dvh flex-col items-center justify-center py-16 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-sage-100 text-forest-950">
          <Package size={34} />
        </div>
        <h1 className="text-xl font-black text-forest-950">برای دیدن سفارش‌هات وارد شو</h1>
        <p className="mt-2 max-w-xs text-xs leading-6 text-neutral-500">تاریخچه سفارش، وضعیت ارسال و مشخصات حساب فقط برای کاربر واردشده در دسترسه.</p>
        <Link href="/login?next=/profile" className="mt-6 flex min-h-12 items-center rounded-full bg-forest-950 px-6 text-sm font-bold text-white">ورود به حساب</Link>
      </main>
    );
  }

  const fields = [
    { key: "name" as const, label: "نام نمایشی", dir: "rtl" as const },
    { key: "username" as const, label: "نام کاربری", dir: "ltr" as const },
    { key: "phone" as const, label: "شماره موبایل", dir: "ltr" as const },
    { key: "email" as const, label: "ایمیل", dir: "ltr" as const },
  ];

  return (
    <main className="site-container pb-16 pt-5 md:pt-8">
      <div className="mb-5 flex items-center justify-between">
        <Link href="/" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 text-forest-950 shadow-sm" aria-label="بازگشت به فروشگاه">
          <ArrowRight size={18} />
        </Link>
        <button onClick={logout} className="flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-primary-800">
          <LogOut size={14} /> خروج
        </button>
      </div>

      <section className="rounded-[1.8rem] border border-white/70 bg-[color:var(--surface)] p-5 shadow-[0_14px_40px_rgba(49,35,42,.06)] md:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-primary-700">حساب کاربری</p>
            <h1 className="mt-1 text-2xl font-black text-forest-950">{user.name}</h1>
            <p className="mt-1 text-xs text-neutral-500" dir="ltr">{user.username ? `@${user.username}` : user.phone || user.email}</p>
          </div>
          <button onClick={() => setEditing((value) => !value)} className="flex h-10 items-center gap-1.5 rounded-full bg-forest-950 px-4 text-xs font-bold text-white">
            <Pencil size={13} /> {editing ? "بستن" : "ویرایش مشخصات"}
          </button>
        </div>

        {editing ? (
          <form onSubmit={saveProfile} className="mt-5 grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="text-[11px] font-bold text-neutral-500">
                {field.label}
                <input
                  dir={field.dir}
                  value={draft[field.key]}
                  onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                  className="mt-1 h-11 w-full rounded-xl border border-nude-200 bg-white/70 px-3 text-xs font-normal text-neutral-900 outline-none focus:border-forest-950"
                />
              </label>
            ))}
            <p className="text-[11px] leading-5 text-neutral-400 sm:col-span-2">اگر ایمیل یا شماره رو عوض کنی، تا تایید دوباره، علامت تاییدش برداشته می‌شه.</p>
            <button type="submit" disabled={saving} className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest-950 text-xs font-bold text-white disabled:opacity-60 sm:col-span-2">
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} ذخیره مشخصات
            </button>
          </form>
        ) : (
          <dl className="mt-5 grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-2xl bg-nude-50/80 p-3"><dt className="text-neutral-400">موبایل</dt><dd className="mt-1 font-bold text-neutral-800" dir="ltr">{user.phone || "ثبت نشده"}</dd></div>
            <div className="rounded-2xl bg-nude-50/80 p-3"><dt className="text-neutral-400">ایمیل</dt><dd className="mt-1 truncate font-bold text-neutral-800" dir="ltr">{user.email || "ثبت نشده"}</dd></div>
            <div className="rounded-2xl bg-nude-50/80 p-3"><dt className="text-neutral-400">روش ورود</dt><dd className="mt-1 font-bold text-neutral-800">{user.authMethods.join("، ") || "حساب کاربری"}</dd></div>
          </dl>
        )}
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-forest-950">سفارش‌هات</h2>
            <p className="text-[11px] text-neutral-500">از ثبت تا تحویل، همین‌جا می‌تونی پیگیرشون باشی</p>
          </div>
          <span className="text-xs font-bold text-neutral-400">{orders.length.toLocaleString("fa-IR")} سفارش</span>
        </div>
        <div className="mb-4 flex gap-2 overflow-x-auto hide-scrollbar">
          {FILTERS.map((item) => (
            <button key={item.id} onClick={() => setFilter(item.id)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${filter === item.id ? "bg-forest-950 text-white" : "bg-white/70 text-neutral-600"}`}>
              {item.label}
            </button>
          ))}
        </div>

        {loadingOrders ? (
          <div className="flex min-h-40 items-center justify-center text-neutral-400"><Loader2 className="animate-spin" size={22} /></div>
        ) : visible.length === 0 ? (
          <div className="rounded-[1.6rem] border border-dashed border-nude-300 bg-white/40 px-6 py-12 text-center">
            <p className="text-sm font-bold text-neutral-700">{filter === "all" ? "هنوز سفارشی با این حساب ثبت نشده" : "تو این وضعیت سفارشی نداری"}</p>
            <p className="mt-1 text-xs text-neutral-400">سفارش‌های مهمان فقط روی همین دستگاه می‌مونن و اینجا دیده نمی‌شن.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((order) => (
              <article key={order.id} className="rounded-[1.5rem] border border-white/70 bg-[color:var(--surface)] p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-black text-neutral-800" dir="ltr">{order.orderNumber}</p>
                    <p className="mt-1 text-[11px] text-neutral-400">{formatWhen(order.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${STATUS_TONE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {order.items.map((item) => (
                    <li key={`${order.id}-${item.productId}-${item.variantText ?? ""}`} className="flex items-center justify-between gap-3 text-xs">
                      <span className="line-clamp-1 text-neutral-700">{item.name} × {item.quantity.toLocaleString("fa-IR")}</span>
                      <span className="shrink-0 font-bold text-forest-950">{formatPrice(item.unitPrice * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-nude-100 pt-3 text-xs">
                  <span className="text-neutral-500">کد پستی {order.shippingAddress.postalCode}</span>
                  <span className="font-black text-forest-950">{formatPrice(order.finalAmount)}</span>
                </div>
                {order.notes && <p className="mt-2 rounded-xl bg-nude-50 px-3 py-2 text-[11px] leading-5 text-neutral-600">توضیح: {order.notes}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
