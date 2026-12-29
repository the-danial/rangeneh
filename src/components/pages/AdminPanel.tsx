"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit3,
  Trash2,
  Package,
  Users,
  BarChart3,
  LogOut,
  Search,
  X,
  Save,
  ShoppingBag,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  FolderTree,
  TicketPercent,
  Megaphone,
} from "lucide-react";
import {
  Product,
  Category,
  Order,
  DiscountCode,
  Announcement,
  useStore,
} from "@/store/useStore";
import { formatPrice } from "@/data/seed";
import Logo from "@/components/Logo";
import CategoryIcon, { categoryIconOptions } from "@/components/CategoryIcon";
import AppDialog from "@/components/ui/AppDialog";
import Button from "@/components/ui/Button";
import Switch from "@/components/ui/Switch";

type AdminTab = "dashboard" | "products" | "categories" | "discounts" | "announcements" | "orders" | "customers";

interface AdminPanelProps {
  onLogout: () => void;
  onReturnToStore?: () => void;
}

export default function AdminPanel({
  onLogout,
  onReturnToStore,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Category Management States
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Discount Management States
  const [editingDiscount, setEditingDiscount] = useState<DiscountCode | null>(null);
  const [isAddingDiscount, setIsAddingDiscount] = useState(false);

  // Announcement Management States
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [isAddingAnnouncement, setIsAddingAnnouncement] = useState(false);

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const discountCodes = useStore((s) => s.discountCodes);
  const announcements = useStore((s) => s.announcements);
  const customers = useStore((s) => s.customers);
  const orders = useStore((s) => s.orders);

  const addProduct = useStore((s) => s.addProduct);
  const updateProduct = useStore((s) => s.updateProduct);
  const deleteProduct = useStore((s) => s.deleteProduct);
  const addCategory = useStore((s) => s.addCategory);
  const updateCategory = useStore((s) => s.updateCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const addDiscountCode = useStore((s) => s.addDiscountCode);
  const updateDiscountCode = useStore((s) => s.updateDiscountCode);
  const deleteDiscountCode = useStore((s) => s.deleteDiscountCode);
  const toggleDiscountCode = useStore((s) => s.toggleDiscountCode);
  const addAnnouncement = useStore((s) => s.addAnnouncement);
  const updateAnnouncement = useStore((s) => s.updateAnnouncement);
  const deleteAnnouncement = useStore((s) => s.deleteAnnouncement);
  const toggleAnnouncement = useStore((s) => s.toggleAnnouncement);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const showToast = useStore((s) => s.showToast);

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.includes(searchTerm) ||
      p.nameEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock < 6);
  const outOfStockProducts = products.filter((p) => p.stock === 0);

  const totalRevenue = orders.reduce((sum, o) => sum + o.finalAmount, 0);

  const tabs: { id: AdminTab; label: string; icon: typeof Package; badge?: number }[] = [
    { id: "dashboard", label: "داشبورد و آمار", icon: BarChart3 },
    {
      id: "products",
      label: "محصولات",
      icon: Package,
      badge: lowStockProducts.length > 0 ? lowStockProducts.length : undefined,
    },
    { id: "categories", label: "دسته‌بندی‌ها", icon: FolderTree, badge: categories.length },
    { id: "discounts", label: "کدهای تخفیف", icon: TicketPercent, badge: discountCodes.filter((d) => d.isActive).length },
    { id: "announcements", label: "اعلان‌ها و اخبار", icon: Megaphone, badge: announcements.filter((a) => a.isActive).length },
    { id: "orders", label: "سفارشات", icon: ShoppingBag, badge: orders.length },
    { id: "customers", label: "مشتریان", icon: Users, badge: customers.length },
  ];

  return (
    <div className="min-h-screen bg-[#141815] text-neutral-100 pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#1b221d] border-b border-white/10 px-4 py-3 safe-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size={32} />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white">پنل مدیریت رنگنه</h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                  مدیریت فروشگاه
                </span>
              </div>
              <p className="text-[10px] text-neutral-400">RANGENEH ADMIN CONSOLE</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onReturnToStore && (
              <button
                onClick={onReturnToStore}
                className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
              >
                <span>مشاهده سایت</span>
                <ArrowRight size={13} />
              </button>
            )}
            <button
              onClick={onLogout}
              className="flex items-center gap-1 text-[11px] font-bold text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20"
            >
              <LogOut size={13} />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1.5 mt-3 overflow-x-auto hide-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                    : "bg-white/5 text-neutral-400 hover:bg-white/10"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                      isActive
                        ? "bg-white text-emerald-800"
                        : "bg-amber-500 text-neutral-950"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Content Area */}
      <main className="site-container max-w-[1440px] py-5">
        {/* ================= 1. DASHBOARD & STATS ================= */}
        {activeTab === "dashboard" && (
          <div className="space-y-4">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-bold">فروش کل فروشگاه</span>
                  <TrendingUp size={16} className="text-emerald-400" />
                </div>
                <p className="text-lg font-black text-white">
                  {formatPrice(totalRevenue)}
                </p>
                <span className="text-[10px] text-emerald-400 mt-1 block">
                  جمع مبالغ نهایی سفارش‌های ثبت‌شده
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-bold">سفارشات ثبت شده</span>
                  <ShoppingBag size={16} className="text-sky-400" />
                </div>
                <p className="text-lg font-black text-white">
                  {orders.length} سفارش
                </p>
                <span className="text-[10px] text-sky-400 mt-1 block">
                  {orders.filter((o) => o.status === "processing").length} در حال پردازش
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-bold">کل کالاها در انبار</span>
                  <Package size={16} className="text-purple-400" />
                </div>
                <p className="text-lg font-black text-white">
                  {products.length} قلم محصول
                </p>
                <span className="text-[10px] text-purple-400 mt-1 block">
                  {categories.length} دسته‌بندی فعال
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between text-neutral-400 mb-1">
                  <span className="text-[11px] font-bold">مشتریان ثبت‌شده</span>
                  <Users size={16} className="text-amber-400" />
                </div>
                <p className="text-lg font-black text-white">
                  {customers.length} کاربر
                </p>
                <span className="text-[10px] text-amber-400 mt-1 block">
                  {customers.filter((c) => c.status === "vip").length} مشتری طلایی VIP
                </span>
              </div>
            </div>

            {/* Low Stock Warning Banner (< 6 Items) */}
            {lowStockProducts.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={18} className="text-amber-400 shrink-0" />
                  <h3 className="text-xs font-black text-amber-300">
                    هشدار موجودی بحرانی انبار (موجودی کمتر از ۶ عدد)
                  </h3>
                </div>
                <p className="text-[11px] text-neutral-300 mb-3">
                  کالاهای زیر به زودی به اتمام می‌رسند. برای جلوگیری از ناموجود شدن نسبت به تامین موجودی اقدام کنید:
                </p>
                <div className="space-y-2">
                  {lowStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs"
                    >
                      <span className="font-bold text-white">{p.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-amber-400 font-black">
                          تنها {p.stock} عدد موجود
                        </span>
                        <button
                          onClick={() => {
                            setEditingProduct(p);
                            setActiveTab("products");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 text-neutral-950 text-[10px] font-bold"
                        >
                          شارژ انبار
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Out of Stock Warning */}
            {outOfStockProducts.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={18} className="text-rose-400 shrink-0" />
                  <h3 className="text-xs font-black text-rose-300">
                    کالاهای ناموجود در سایت ({outOfStockProducts.length} قلم)
                  </h3>
                </div>
                <div className="space-y-1.5">
                  {outOfStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-white/5 text-xs"
                    >
                      <span className="text-neutral-300">{p.name}</span>
                      <span className="text-rose-400 font-bold text-[11px]">ناموجود</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= 2. PRODUCTS MANAGEMENT ================= */}
        {activeTab === "products" && (
          <div className="space-y-4">
            {/* Search, Filter & Add Button */}
            <div className="flex flex-col gap-2.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    size={15}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                  />
                  <input
                    type="text"
                    placeholder="جستجو در نام، برند یا کد محصول..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full h-11 pr-10 pl-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  onClick={() => setIsAddingProduct(true)}
                  className="px-4 h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                >
                  <Plus size={16} />
                  <span>محصول جدید</span>
                </button>
              </div>

              {/* Category Filter Chips */}
              <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                <button
                  onClick={() => setCategoryFilter("all")}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                    categoryFilter === "all"
                      ? "bg-emerald-600 text-white"
                      : "bg-white/5 text-neutral-400 hover:bg-white/10"
                  }`}
                >
                  همه دسته‌ها ({products.length})
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategoryFilter(c.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                      categoryFilter === c.id
                        ? "bg-emerald-600 text-white"
                        : "bg-white/5 text-neutral-400 hover:bg-white/10"
                    }`}
                  >
                    <CategoryIcon icon={c.icon} size={14} />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Products List */}
            <div className="space-y-2.5">
              {filteredProducts.map((p) => {
                const isOut = p.stock === 0;
                const isLow = p.stock > 0 && p.stock < 6;
                const cat = categories.find((c) => c.id === p.category);

                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-neutral-900 shrink-0">
                      <img
                        src={p.images[0] || "/product-placeholder.svg"}
                        onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-emerald-400 font-bold">
                          {cat?.name}
                        </span>
                        {p.brand && (
                          <span className="text-[10px] text-neutral-400">
                            • {p.brand}
                          </span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-white line-clamp-1 mt-0.5">
                        {p.name}
                      </h4>

                      <div className="flex items-center gap-3 mt-1.5 text-[11px]">
                        <span className="font-black text-emerald-400">
                          {formatPrice(p.discountPrice ?? p.price)}
                        </span>
                        <span className="text-neutral-500">|</span>
                        <span
                          className={`font-bold ${
                            isOut
                              ? "text-rose-400"
                              : isLow
                              ? "text-amber-400"
                              : "text-neutral-300"
                          }`}
                        >
                          موجودی: {p.stock} عدد
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => setEditingProduct(p)}
                        className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 flex items-center justify-center transition-colors"
                        title="ویرایش محصول"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`آیا از حذف «${p.name}» مطمئن هستید؟`)) {
                            deleteProduct(p.id);
                            showToast("محصول با موفقیت حذف شد", "info");
                          }
                        }}
                        className="w-8 h-8 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 flex items-center justify-center transition-colors"
                        title="حذف محصول"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= 2.5 CATEGORIES MANAGEMENT ================= */}
        {activeTab === "categories" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-white">مدیریت دسته‌بندی‌ها و زیردسته‌ها</h3>
                <p className="text-[11px] text-neutral-400 mt-1">
                  ایجاد، ویرایش و حذف دسته‌بندی‌های اصلی و زیردسته‌های محصولات فروشگاه
                </p>
              </div>
              <Button
                onClick={() => setIsAddingCategory(true)}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-500 text-white border-none shadow-md"
              >
                <Plus size={15} />
                <span>دسته جدید</span>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => {
                const productCount = products.filter((p) => p.category === cat.id).length;
                return (
                  <div
                    key={cat.id}
                    className="flex flex-col justify-between p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <CategoryIcon icon={cat.icon} size={20} />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-white leading-tight">{cat.name}</h4>
                            <p className="text-[10px] text-neutral-500 font-mono mt-0.5" dir="ltr">
                              {cat.nameEn}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/5 text-neutral-400 font-bold">
                          {productCount} کالا
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-white/5">
                        <span className="text-[10px] font-bold text-neutral-500 block mb-2">زیردسته‌ها:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.subcategories && cat.subcategories.length > 0 ? (
                            cat.subcategories.map((sub) => (
                              <span
                                key={sub.id}
                                className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/5 text-[10px] text-neutral-300"
                              >
                                {sub.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-neutral-500 italic">بدون زیردسته</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-white/5">
                      <button
                        onClick={() => setEditingCategory(cat)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-[11px] font-bold transition-colors"
                      >
                        <Edit3 size={13} />
                        <span>ویرایش</span>
                      </button>
                      <button
                        onClick={() => {
                          if (productCount > 0) {
                            showToast("نمی‌توان دسته‌ای که دارای محصول است را حذف کرد", "error");
                            return;
                          }
                          if (confirm(`آیا از حذف دسته «${cat.name}» مطمئن هستید؟`)) {
                            deleteCategory(cat.id);
                            showToast("دسته‌بندی با موفقیت حذف شد", "info");
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[11px] font-bold transition-colors"
                      >
                        <Trash2 size={13} />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= 2.6 DISCOUNT CODES MANAGEMENT ================= */}
        {activeTab === "discounts" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-white">مدیریت کدهای تخفیف</h3>
                <p className="text-[11px] text-neutral-400 mt-1">
                  کدهای درصدی یا مبلغی بسازید، حداقل خرید بگذارید و هر وقت خواستید فعال یا متوقفشان کنید
                </p>
              </div>
              <Button
                onClick={() => setIsAddingDiscount(true)}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-500 text-white border-none shadow-md shrink-0"
              >
                <Plus size={15} />
                <span>کد تخفیف جدید</span>
              </Button>
            </div>

            {discountCodes.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                <TicketPercent size={32} className="mx-auto text-neutral-500 mb-3" />
                <p className="text-xs font-bold text-neutral-300">هنوز کد تخفیفی ثبت نشده است</p>
                <p className="text-[11px] text-neutral-500 mt-1">اولین کد تخفیف فروشگاه را بسازید.</p>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {discountCodes.map((disc) => (
                  <div
                    key={disc.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      disc.isActive
                        ? "bg-white/5 border-white/10 hover:border-white/20"
                        : "bg-white/[0.02] border-white/5 opacity-65"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-black tracking-wider"
                            dir="ltr"
                          >
                            {disc.code}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 font-bold">
                            {disc.type === "percent"
                              ? `${disc.value.toLocaleString("fa-IR")}٪ تخفیف`
                              : `${formatPrice(disc.value)} تخفیف`}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white mt-2">{disc.title}</h4>
                      </div>
                      <Switch
                        checked={disc.isActive}
                        onCheckedChange={() => {
                          toggleDiscountCode(disc.id);
                          showToast(disc.isActive ? "کد تخفیف غیرفعال شد" : "کد تخفیف فعال شد", "info");
                        }}
                        ariaLabel={`تغییر وضعیت کد ${disc.code}`}
                        dark
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-neutral-400">
                      {disc.minOrderAmount ? (
                        <span className="px-2 py-1 rounded-lg bg-white/5">
                          حداقل خرید: {formatPrice(disc.minOrderAmount)}
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded-lg bg-white/5">بدون حداقل خرید</span>
                      )}
                      {disc.type === "percent" && disc.maxDiscountAmount ? (
                        <span className="px-2 py-1 rounded-lg bg-white/5">
                          سقف تخفیف: {formatPrice(disc.maxDiscountAmount)}
                        </span>
                      ) : null}
                      {disc.expiresAt && (
                        <span className="px-2 py-1 rounded-lg bg-white/5" dir="ltr">
                          انقضا: {disc.expiresAt}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-white/5">
                      <button
                        onClick={() => setEditingDiscount(disc)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-[11px] font-bold transition-colors"
                      >
                        <Edit3 size={13} />
                        <span>ویرایش</span>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`کد تخفیف «${disc.code}» حذف شود؟`)) {
                            deleteDiscountCode(disc.id);
                            showToast("کد تخفیف حذف شد", "info");
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[11px] font-bold transition-colors"
                      >
                        <Trash2 size={13} />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= 2.7 ANNOUNCEMENTS MANAGEMENT ================= */}
        {activeTab === "announcements" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-white">اعلان‌ها و خبرهای کوتاه صفحه اول</h3>
                <p className="text-[11px] text-neutral-400 mt-1">
                  پیام‌های کوتاه بالای صفحه اول فروشگاه که بین تخفیف‌ها، شارژ کالا و خبرهای شعبه می‌چرخند
                </p>
              </div>
              <Button
                onClick={() => setIsAddingAnnouncement(true)}
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-500 text-white border-none shadow-md shrink-0"
              >
                <Plus size={15} />
                <span>اعلان جدید</span>
              </Button>
            </div>

            {announcements.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                <Megaphone size={32} className="mx-auto text-neutral-500 mb-3" />
                <p className="text-xs font-bold text-neutral-300">فعلاً اعلانی ثبت نشده است</p>
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann) => {
                  const linkedCat = categories.find((c) => c.id === ann.categoryId);
                  return (
                    <div
                      key={ann.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        ann.isActive
                          ? "bg-white/5 border-white/10 hover:border-white/20"
                          : "bg-white/[0.02] border-white/5 opacity-65"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-primary-500/20 border border-primary-400/30 text-primary-200 text-[10px] font-black">
                              {ann.badge}
                            </span>
                            {ann.categoryId && (
                              <span className="text-[10px] text-emerald-300">
                                مقصد: {ann.categoryId === "all" ? "همه محصولات" : linkedCat?.name ?? "فروشگاه"}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-white mt-2 leading-6">{ann.text}</p>
                        </div>
                        <Switch
                          checked={ann.isActive}
                          onCheckedChange={() => {
                            toggleAnnouncement(ann.id);
                            showToast(ann.isActive ? "اعلان مخفی شد" : "اعلان در صفحه اول فعال شد", "info");
                          }}
                          ariaLabel={`تغییر وضعیت اعلان ${ann.badge}`}
                          dark
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-white/5">
                        <button
                          onClick={() => setEditingAnnouncement(ann)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 text-[11px] font-bold transition-colors"
                        >
                          <Edit3 size={13} />
                          <span>ویرایش</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("این اعلان حذف شود؟")) {
                              deleteAnnouncement(ann.id);
                              showToast("اعلان حذف شد", "info");
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[11px] font-bold transition-colors"
                        >
                          <Trash2 size={13} />
                          <span>حذف</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= 3. ORDERS MANAGEMENT ================= */}
        {activeTab === "orders" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black text-white">سفارشات ثبت شده</h3>
              <span className="text-[11px] text-neutral-400">
                {orders.length} سفارش در سیستم
              </span>
            </div>

            {orders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black text-white font-mono">
                      {ord.orderNumber}
                    </span>
                    <span className="text-[10px] text-neutral-400 block mt-0.5">
                      {ord.createdAt}
                    </span>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={ord.status}
                    onChange={(e) =>
                      updateOrderStatus(ord.id, e.target.value as Order["status"])
                    }
                    className="h-8 px-2.5 rounded-xl bg-white/10 border border-white/20 text-xs font-bold text-white outline-none"
                  >
                    <option value="pending" className="bg-neutral-900">در انتظار</option>
                    <option value="processing" className="bg-neutral-900">در حال پردازش</option>
                    <option value="shipped" className="bg-neutral-900">ارسال شده</option>
                    <option value="delivered" className="bg-neutral-900">تحویل داده شده</option>
                    <option value="cancelled" className="bg-neutral-900">لغو شده</option>
                  </select>
                </div>

                {/* Recipient info */}
                <div className="p-2.5 rounded-xl bg-white/5 text-[11px] text-neutral-300 space-y-1">
                  <div className="flex justify-between">
                    <span>تحویل‌گیرنده: <b>{ord.shippingAddress.fullName}</b></span>
                    <span dir="ltr">{ord.shippingAddress.phone}</span>
                  </div>
                  <div>نشانی: {ord.shippingAddress.city}، {ord.shippingAddress.address}</div>
                  {ord.shippingAddress.postalCode && <div>کد پستی: {ord.shippingAddress.postalCode}</div>}
                  {ord.notes && <div>توضیح مشتری: {ord.notes}</div>}
                </div>

                {/* Items */}
                <div className="space-y-1.5 pt-1">
                  {ord.items.map((i, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs text-neutral-300"
                    >
                      <span className="line-clamp-1">{i.product.name} × {i.quantity}</span>
                      <span className="font-bold text-emerald-400">
                        {formatPrice(
                          (i.product.discountPrice ?? i.product.price) * i.quantity
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs">
                  <span className="text-neutral-400">روش پرداخت: {ord.paymentMethod}</span>
                  <span className="font-black text-sm text-white">
                    مبلغ کل: {formatPrice(ord.finalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= 4. CUSTOMERS MANAGEMENT ================= */}
        {activeTab === "customers" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black text-white">مشتریان فروشگاه</h3>
              <span className="text-[11px] text-neutral-400">
                {customers.length} کاربر ثبت شده
              </span>
            </div>

            {customers.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="w-11 h-11 rounded-2xl overflow-hidden bg-neutral-800 shrink-0">
                  {c.avatar ? (
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-white bg-emerald-700">
                      {c.name[0]}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-white">{c.name}</h4>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                        c.status === "vip"
                          ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                          : "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30"
                      }`}
                    >
                      {c.status === "vip" ? "کاربر ویژه VIP" : "کاربر فعال"}
                    </span>
                  </div>

                  <p className="text-[10px] text-neutral-400 mt-0.5" dir="ltr">
                    {c.phone} • {c.email}
                  </p>

                  {c.address && (
                    <p className="text-[10px] text-neutral-400 mt-1 line-clamp-1">
                      {c.address}
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-2 pt-2 border-t border-white/5 text-[11px]">
                    <span className="text-neutral-400">
                      تعداد سفارش: <b className="text-white">{c.ordersCount}</b>
                    </span>
                    <span className="text-neutral-400">
                      مجموع خرید: <b className="text-emerald-400">{formatPrice(c.totalSpent)}</b>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ================= PRODUCT EDITOR MODAL ================= */}
      <AnimatePresence>
        {(editingProduct || isAddingProduct) && (
          <ProductEditorModal
            product={editingProduct}
            categories={categories}
            onSave={(prod) => {
              if (editingProduct) {
                updateProduct(prod);
                showToast("تغییرات محصول با موفقیت ذخیره شد", "success");
              } else {
                addProduct(prod);
                showToast("محصول جدید با موفقیت اضافه شد", "success");
              }
              setEditingProduct(null);
              setIsAddingProduct(false);
            }}
            onClose={() => {
              setEditingProduct(null);
              setIsAddingProduct(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* ================= CATEGORY EDITOR MODAL ================= */}
      <AnimatePresence>
        {(editingCategory || isAddingCategory) && (
          <CategoryEditorModal
            category={editingCategory}
            onSave={(cat) => {
              if (editingCategory) {
                updateCategory(cat);
                showToast("تغییرات دسته‌بندی با موفقیت ذخیره شد", "success");
              } else {
                addCategory(cat);
                showToast("دسته‌بندی جدید با موفقیت اضافه شد", "success");
              }
              setEditingCategory(null);
              setIsAddingCategory(false);
            }}
            onClose={() => {
              setEditingCategory(null);
              setIsAddingCategory(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* ================= DISCOUNT CODE EDITOR MODAL ================= */}
      <AnimatePresence>
        {(editingDiscount || isAddingDiscount) && (
          <DiscountEditorModal
            discount={editingDiscount}
            existingCodes={discountCodes}
            onSave={(disc) => {
              if (editingDiscount) {
                updateDiscountCode(disc);
                showToast("کد تخفیف با موفقیت ویرایش شد", "success");
              } else {
                addDiscountCode(disc);
                showToast("کد تخفیف جدید ساخته شد", "success");
              }
              setEditingDiscount(null);
              setIsAddingDiscount(false);
            }}
            onClose={() => {
              setEditingDiscount(null);
              setIsAddingDiscount(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* ================= ANNOUNCEMENT EDITOR MODAL ================= */}
      <AnimatePresence>
        {(editingAnnouncement || isAddingAnnouncement) && (
          <AnnouncementEditorModal
            announcement={editingAnnouncement}
            categories={categories}
            onSave={(ann) => {
              if (editingAnnouncement) {
                updateAnnouncement(ann);
                showToast("اعلان با موفقیت به‌روزرسانی شد", "success");
              } else {
                addAnnouncement(ann);
                showToast("اعلان جدید به صفحه اول اضافه شد", "success");
              }
              setEditingAnnouncement(null);
              setIsAddingAnnouncement(false);
            }}
            onClose={() => {
              setEditingAnnouncement(null);
              setIsAddingAnnouncement(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ================= PRODUCT EDITOR MODAL COMPONENT ================= */
function ProductEditorModal({
  product,
  categories,
  onSave,
  onClose,
}: {
  product: Product | null;
  categories: Category[];
  onSave: (p: Product) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Product>(
    product ?? {
      id: `prod-${Date.now()}`,
      name: "",
      nameEn: "",
      price: 500000,
      discountPrice: undefined,
      images: [
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
      ],
      category: categories[0]?.id ?? "cat-1",
      subcategory: categories[0]?.subcategories?.[0]?.id ?? "",
      brand: "رنگنه",
      shortDescription: "",
      fullDescription: "",
      howToUse: "",
      ingredients: "",
      variants: [
        { id: "v-size-default", name: "حجم", value: "50ml", type: "size" },
      ],
      stock: 10,
      isNew: true,
      isFeatured: false,
      createdAt: new Date().toISOString().split("T")[0],
      tags: [],
    }
  );

  const [newVariantName, setNewVariantName] = useState("رنگ");
  const [newVariantValue, setNewVariantValue] = useState("#c41e3a");
  const [newVariantType, setNewVariantType] = useState<
    "color" | "size" | "code" | "custom"
  >("color");
  const [newTag, setNewTag] = useState("");
  const [formError, setFormError] = useState("");

  const updateField = <K extends keyof Product>(key: K, val: Product[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const selectedCategory = categories.find((c) => c.id === form.category);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 md:p-4">
      <motion.div
        className="absolute inset-0 bg-black/70 backdrop-blur-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      <motion.div
        className="relative w-full max-w-2xl bg-[#1b221d] text-white rounded-t-[2.5rem] md:rounded-[2.5rem] p-6 max-h-[92vh] overflow-y-auto z-10 shadow-2xl safe-bottom"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 350 }}
      >
        <div className="w-12 h-1.5 rounded-full bg-white/20 mx-auto mb-4" />

        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <h3 className="text-base font-black">
            {product ? "ویرایش محصول" : "افزودن محصول جدید به رنگنه"}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Persian & English Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                نام فارسی محصول *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="مثال: کرم مرطوب‌کننده لوکس"
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                نام انگلیسی (اختیاری)
              </label>
              <input
                type="text"
                value={form.nameEn ?? ""}
                onChange={(e) => updateField("nameEn", e.target.value)}
                placeholder="Hydrating Cream"
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
                dir="ltr"
              />
            </div>
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                دسته‌بندی اصلی *
              </label>
              <select
                value={form.category}
                onChange={(e) => {
                  updateField("category", e.target.value);
                  const firstSub = categories.find((c) => c.id === e.target.value)
                    ?.subcategories?.[0]?.id;
                  updateField("subcategory", firstSub);
                }}
                className="w-full h-10 px-3 rounded-xl bg-neutral-900 border border-white/10 text-white outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                زیردسته
              </label>
              <select
                value={form.subcategory ?? ""}
                onChange={(e) => updateField("subcategory", e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-neutral-900 border border-white/10 text-white outline-none"
              >
                <option value="">انتخاب زیردسته</option>
                {selectedCategory?.subcategories?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Brand & Stock */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">برند</label>
              <input
                type="text"
                value={form.brand ?? ""}
                onChange={(e) => updateField("brand", e.target.value)}
                placeholder="مثال: رِنگنه / مَک / شنل"
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                موجودی انبار (عدد) *
              </label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => updateField("stock", Math.max(0, Math.floor(Number(e.target.value))))}
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none font-bold"
                dir="ltr"
              />
              {form.stock < 6 && form.stock > 0 && (
                <span className="text-[10px] text-amber-400 mt-1 block">
                  زیر ۶ عدد: هشدار کمبود موجودی در سایت فعال می‌شود
                </span>
              )}
              {form.stock === 0 && (
                <span className="text-[10px] text-rose-400 mt-1 block">
                  موجودی صفر: قیمت در سایت پنهان و برچسب ناموجود نمایش داده می‌شود
                </span>
              )}
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                قیمت اصلی (تومان) *
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => updateField("price", Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
                dir="ltr"
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                قیمت تخفیف‌دار (تومان)
              </label>
              <input
                type="number"
                value={form.discountPrice ?? ""}
                onChange={(e) =>
                  updateField(
                    "discountPrice",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                placeholder="خالی برای بدون تخفیف"
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
                dir="ltr"
              />
            </div>
          </div>

          {/* Image URLs */}
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">
              تصاویر محصول (آدرس URL)
            </label>
            {form.images.map((img, idx) => (
              <div key={idx} className="flex gap-2 mb-2 items-center">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-900 border border-white/10 shrink-0">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
                <input
                  type="text"
                  value={img}
                  onChange={(e) => {
                    const next = [...form.images];
                    next[idx] = e.target.value;
                    updateField("images", next);
                  }}
                  className="flex-1 h-9 px-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                  dir="ltr"
                />
                {form.images.length > 1 && (
                  <button
                    onClick={() =>
                      updateField(
                        "images",
                        form.images.filter((_, j) => j !== idx)
                      )
                    }
                    className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() =>
                updateField("images", [
                  ...form.images,
                  "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
                ])
              }
              className="text-[11px] text-emerald-400 font-bold mt-1"
            >
              + افزودن تصویر دیگر
            </button>
          </div>

          {/* Variants (Colors, Sizes, Codes) */}
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-neutral-300 font-bold block mb-2">
              تنوع‌های محصول (رنگ‌ها، سایزها، کدها):
            </span>

            <div className="flex flex-wrap gap-2 mb-3">
              {form.variants.map((v, i) => (
                <div
                  key={v.id}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/10 text-xs"
                >
                  {v.type === "color" && (
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: v.value }}
                    />
                  )}
                  <span>
                    {v.name}: {v.value}
                  </span>
                  <button
                    onClick={() =>
                      updateField(
                        "variants",
                        form.variants.filter((_, idx) => idx !== i)
                      )
                    }
                    className="mr-1 text-neutral-400 hover:text-rose-400"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 flex-wrap items-center">
              <select
                value={newVariantType}
                onChange={(e) =>
                  setNewVariantType(e.target.value as Product["variants"][0]["type"])
                }
                className="h-8 px-2 rounded-lg bg-neutral-900 border border-white/15 text-xs text-white"
              >
                <option value="color">رنگ (Color)</option>
                <option value="size">سایز/حجم (Size)</option>
                <option value="code">کد/شید (Code)</option>
              </select>

              <input
                type="text"
                placeholder="عنوان (مثال: رنگ / حجم)"
                value={newVariantName}
                onChange={(e) => setNewVariantName(e.target.value)}
                className="w-24 h-8 px-2 rounded-lg bg-white/5 border border-white/15 text-xs text-white outline-none"
              />

              <input
                type="text"
                placeholder="مقدار (مثال: #c41e3a یا 50ml)"
                value={newVariantValue}
                onChange={(e) => setNewVariantValue(e.target.value)}
                className="w-36 h-8 px-2 rounded-lg bg-white/5 border border-white/15 text-xs text-white outline-none"
                dir="ltr"
              />

              <button
                onClick={() => {
                  if (newVariantName.trim() && newVariantValue.trim()) {
                    updateField("variants", [
                      ...form.variants,
                      {
                        id: `v-${Date.now()}`,
                        name: newVariantName.trim(),
                        value: newVariantValue.trim(),
                        type: newVariantType,
                      },
                    ]);
                  }
                }}
                className="px-3 h-8 rounded-lg bg-emerald-600 text-white font-bold text-xs"
              >
                + افزودن تنوع
              </button>
            </div>
          </div>

          {/* Descriptions */}
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">
              توضیح کوتاه *
            </label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => updateField("shortDescription", e.target.value)}
              placeholder="یک خط توضیح مختصر برای کارت محصول"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
            />
          </div>

          <div>
            <label className="text-neutral-400 block mb-1 font-bold">
              توضیحات کامل محصول
            </label>
            <textarea
              rows={3}
              value={form.fullDescription}
              onChange={(e) => updateField("fullDescription", e.target.value)}
              placeholder="توضیحات کامل و تخصصی عملکرد و خواص محصول..."
              className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-white outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                نحوه مصرف
              </label>
              <textarea
                rows={2}
                value={form.howToUse ?? ""}
                onChange={(e) => updateField("howToUse", e.target.value)}
                placeholder="طریقه استفاده..."
                className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-white outline-none resize-none"
              />
            </div>
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">
                ترکیبات اصلی
              </label>
              <textarea
                rows={2}
                value={form.ingredients ?? ""}
                onChange={(e) => updateField("ingredients", e.target.value)}
                placeholder="مواد تشکیل‌دهنده..."
                className="w-full p-2.5 rounded-xl bg-white/5 border border-white/10 text-white outline-none resize-none"
              />
            </div>
          </div>

          {/* Badges */}
          <div className="flex gap-5 pt-2">
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={form.isNew ?? false}
                onChange={(e) => updateField("isNew", e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
              <span>برچسب «محصول جدید»</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={form.isFeatured ?? false}
                onChange={(e) => updateField("isFeatured", e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
              <span>برچسب «پیشنهاد ویژه»</span>
            </label>
          </div>

          {/* Tags and validation */}
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">برچسب‌های جستجو</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {form.tags?.map((tag) => <span key={tag} className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1">{tag}<button type="button" onClick={() => updateField("tags", form.tags?.filter((item) => item !== tag))} aria-label={`حذف ${tag}`}><X size={11} /></button></span>)}
            </div>
            <div className="flex gap-2"><input value={newTag} onChange={(event) => setNewTag(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); const tag = newTag.trim(); if (tag && !form.tags?.includes(tag)) updateField("tags", [...(form.tags ?? []), tag]); setNewTag(""); } }} className="h-9 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 text-white outline-none" placeholder="مثلاً: ریمل، ضدآب" /><button type="button" onClick={() => { const tag = newTag.trim(); if (tag && !form.tags?.includes(tag)) updateField("tags", [...(form.tags ?? []), tag]); setNewTag(""); }} className="rounded-xl bg-white/10 px-3">افزودن</button></div>
          </div>
          {formError && <p className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-xs text-rose-200" role="alert">{formError}</p>}

          {/* Submit */}
          <button
            onClick={() => {
              const images = form.images.map((image) => image.trim()).filter(Boolean);
              const discount = form.discountPrice;
              if (form.name.trim().length < 2) return setFormError("نام فارسی محصول را کامل وارد کنید");
              if (!form.category) return setFormError("دسته‌بندی محصول را انتخاب کنید");
              if (!Number.isFinite(form.price) || form.price <= 0) return setFormError("قیمت اصلی باید بزرگ‌تر از صفر باشد");
              if (discount !== undefined && (!Number.isFinite(discount) || discount <= 0 || discount >= form.price)) return setFormError("قیمت تخفیف باید بزرگ‌تر از صفر و کمتر از قیمت اصلی باشد");
              if (!Number.isInteger(form.stock) || form.stock < 0) return setFormError("موجودی باید یک عدد صحیح صفر یا بیشتر باشد");
              if (!images.length || images.some((image) => !/^(https?:\/\/|\/(?!\/))/.test(image))) return setFormError("حداقل یک آدرس تصویر معتبر با http یا مسیر محلی وارد کنید");
              if (!form.shortDescription.trim()) return setFormError("توضیح کوتاه محصول الزامی است");
              setFormError("");
              onSave({ ...form, name: form.name.trim(), nameEn: form.nameEn?.trim(), brand: form.brand?.trim(), shortDescription: form.shortDescription.trim(), images });
            }}
            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 mt-4"
          >
            <Save size={18} />
            <span>ذخیره نهایی محصول در سیستم</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ================= CATEGORY EDITOR MODAL COMPONENT ================= */
function CategoryEditorModal({
  category,
  onSave,
  onClose,
}: {
  category: Category | null;
  onSave: (c: Category) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Category>(
    category ?? {
      id: `cat-${Date.now()}`,
      name: "",
      nameEn: "",
      icon: "general",
      subcategories: [],
    }
  );

  const [newSubName, setNewSubName] = useState("");
  const [formError, setFormError] = useState("");

  const updateField = <K extends keyof Category>(key: K, val: Category[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleAddSub = () => {
    const name = newSubName.trim();
    if (!name) return;
    const newSub = { id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name };
    updateField("subcategories", [...(form.subcategories ?? []), newSub]);
    setNewSubName("");
  };

  const handleRemoveSub = (subId: string) => {
    updateField(
      "subcategories",
      (form.subcategories ?? []).filter((sub) => sub.id !== subId)
    );
  };

  return (
    <AppDialog
      open={true}
      onOpenChange={(open) => !open && onClose()}
      title={category ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی جدید"}
      description="نام، نام انگلیسی و آیکون دسته‌بندی را مشخص کرده و زیردسته‌ها را مدیریت کنید."
      dark={true}
      wide={false}
    >
      <div className="space-y-4 text-xs">
        {/* Names */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">نام فارسی دسته *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="مثال: مراقبت پوست"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">نام انگلیسی *</label>
            <input
              type="text"
              value={form.nameEn}
              onChange={(e) => updateField("nameEn", e.target.value)}
              placeholder="Skincare"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
              dir="ltr"
            />
          </div>
        </div>

        {/* Icon Selector */}
        <div>
          <label className="text-neutral-400 block mb-2 font-bold">آیکون دسته *</label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {categoryIconOptions.map((opt) => {
              const isSelected = form.icon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateField("icon", opt.id)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border transition-all ${
                    isSelected
                      ? "bg-emerald-600/20 border-emerald-500 text-emerald-400"
                      : "bg-white/5 border-white/10 text-neutral-400 hover:bg-white/10 hover:text-neutral-200"
                  }`}
                >
                  <CategoryIcon icon={opt.id} size={20} />
                  <span className="text-[9px] font-bold truncate w-full text-center">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subcategories */}
        <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
          <span className="text-neutral-300 font-bold block mb-2">زیردسته‌ها:</span>
          <div className="flex flex-wrap gap-2 mb-3">
            {form.subcategories && form.subcategories.length > 0 ? (
              form.subcategories.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/10 border border-white/10 text-xs"
                >
                  <span>{sub.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSub(sub.id)}
                    className="text-neutral-400 hover:text-rose-400 transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))
            ) : (
              <span className="text-[10px] text-neutral-500 italic">هیچ زیردسته‌ای تعریف نشده است</span>
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="نام زیردسته جدید..."
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSub();
                }
              }}
              className="flex-1 h-9 px-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handleAddSub}
              className="px-3 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors"
            >
              افزودن
            </button>
          </div>
        </div>

        {formError && (
          <p className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-xs text-rose-200" role="alert">
            {formError}
          </p>
        )}

        {/* Submit */}
        <Button
          onClick={() => {
            if (form.name.trim().length < 2) {
              setFormError("نام فارسی دسته باید حداقل ۲ حرف باشد");
              return;
            }
            if (form.nameEn.trim().length < 2) {
              setFormError("نام انگلیسی دسته باید حداقل ۲ حرف باشد");
              return;
            }
            setFormError("");
            onSave({
              ...form,
              name: form.name.trim(),
              nameEn: form.nameEn.trim(),
            });
          }}
          className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 mt-2"
        >
          <Save size={18} />
          <span>ذخیره دسته‌بندی</span>
        </Button>
      </div>
    </AppDialog>
  );
}

/* ================= DISCOUNT CODE EDITOR MODAL ================= */
function DiscountEditorModal({
  discount,
  existingCodes,
  onSave,
  onClose,
}: {
  discount: DiscountCode | null;
  existingCodes: DiscountCode[];
  onSave: (d: DiscountCode) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<DiscountCode>(
    discount ?? {
      id: `disc-${Date.now()}`,
      code: "",
      title: "",
      type: "percent",
      value: 15,
      minOrderAmount: undefined,
      maxDiscountAmount: undefined,
      isActive: true,
      expiresAt: "",
      createdAt: new Date().toISOString().split("T")[0],
    }
  );
  const [formError, setFormError] = useState("");

  const updateField = <K extends keyof DiscountCode>(key: K, val: DiscountCode[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <AppDialog
      open={true}
      onOpenChange={(open) => !open && onClose()}
      title={discount ? "ویرایش کد تخفیف" : "ساخت کد تخفیف جدید"}
      description="کد، درصد یا مبلغ تخفیف و شرایط اعمال آن در سبد خرید را مشخص کنید."
      dark={true}
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">کد تخفیف (حروف انگلیسی و عدد) *</label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => updateField("code", e.target.value.toUpperCase().replace(/\s+/g, ""))}
              placeholder="مثلاً: YALDA25"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white font-mono uppercase outline-none focus:border-emerald-500"
              dir="ltr"
            />
          </div>
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">عنوان تخفیف *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="مثلاً: تخفیف ویژه آخر هفته"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">نوع تخفیف *</label>
            <select
              value={form.type}
              onChange={(e) => updateField("type", e.target.value as DiscountCode["type"])}
              className="w-full h-10 px-3 rounded-xl bg-neutral-900 border border-white/10 text-white outline-none"
            >
              <option value="percent">درصدی (%)</option>
              <option value="fixed">مبلغ ثابت (تومان)</option>
            </select>
          </div>
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">
              {form.type === "percent" ? "درصد تخفیف (۱ تا ۹۰) *" : "مبلغ تخفیف (تومان) *"}
            </label>
            <input
              type="number"
              value={form.value}
              onChange={(e) => updateField("value", Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
              dir="ltr"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">حداقل مبلغ خرید (تومان - اختیاری)</label>
            <input
              type="number"
              value={form.minOrderAmount ?? ""}
              onChange={(e) => updateField("minOrderAmount", e.target.value ? Number(e.target.value) : undefined)}
              placeholder="خالی = بدون شرط"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
              dir="ltr"
            />
          </div>
          {form.type === "percent" ? (
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">سقف تخفیف (تومان - اختیاری)</label>
              <input
                type="number"
                value={form.maxDiscountAmount ?? ""}
                onChange={(e) => updateField("maxDiscountAmount", e.target.value ? Number(e.target.value) : undefined)}
                placeholder="خالی = بدون سقف"
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
                dir="ltr"
              />
            </div>
          ) : (
            <div>
              <label className="text-neutral-400 block mb-1 font-bold">تاریخ انقضا (اختیاری)</label>
              <input
                type="date"
                value={form.expiresAt ?? ""}
                onChange={(e) => updateField("expiresAt", e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
                dir="ltr"
              />
            </div>
          )}
        </div>

        {form.type === "percent" && (
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">تاریخ انقضا (اختیاری)</label>
            <input
              type="date"
              value={form.expiresAt ?? ""}
              onChange={(e) => updateField("expiresAt", e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
              dir="ltr"
            />
          </div>
        )}

        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
          <div>
            <span className="font-bold text-white block">کد تخفیف فعال باشد</span>
            <span className="text-[10px] text-neutral-400">در صورت غیرفعالسازی، در سبد خرید اعمال نمی‌شود</span>
          </div>
          <Switch
            checked={form.isActive}
            onCheckedChange={(checked) => updateField("isActive", checked)}
            ariaLabel="وضعیت فعال بودن کد تخفیف"
            dark
          />
        </div>

        {formError && (
          <p className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-xs text-rose-200" role="alert">
            {formError}
          </p>
        )}

        <Button
          onClick={() => {
            const cleanCode = form.code.trim().toUpperCase();
            if (!/^[A-Z0-9_-]{3,24}$/.test(cleanCode)) {
              setFormError("کد تخفیف باید بین ۳ تا ۲۴ کاراکتر انگلیسی، عدد یا خط تیره باشد");
              return;
            }
            const duplicate = existingCodes.some(
              (item) => item.code.toUpperCase() === cleanCode && item.id !== form.id
            );
            if (duplicate) {
              setFormError("این کد تخفیف قبلاً ثبت شده است");
              return;
            }
            if (form.title.trim().length < 2) {
              setFormError("یک عنوان کوتاه برای کد تخفیف بنویسید");
              return;
            }
            if (!Number.isFinite(form.value) || form.value <= 0) {
              setFormError("مقدار تخفیف باید بزرگ‌تر از صفر باشد");
              return;
            }
            if (form.type === "percent" && (form.value < 1 || form.value > 95)) {
              setFormError("درصد تخفیف باید بین ۱ تا ۹۵ درصد باشد");
              return;
            }
            if (form.minOrderAmount !== undefined && (!Number.isFinite(form.minOrderAmount) || form.minOrderAmount < 0)) {
              setFormError("حداقل مبلغ خرید معتبر نیست");
              return;
            }
            if (form.maxDiscountAmount !== undefined && (!Number.isFinite(form.maxDiscountAmount) || form.maxDiscountAmount <= 0)) {
              setFormError("سقف تخفیف باید بزرگ‌تر از صفر باشد");
              return;
            }
            setFormError("");
            onSave({
              ...form,
              code: cleanCode,
              title: form.title.trim(),
              expiresAt: form.expiresAt?.trim() || undefined,
            });
          }}
          className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 mt-2"
        >
          <Save size={18} />
          <span>ذخیره کد تخفیف</span>
        </Button>
      </div>
    </AppDialog>
  );
}

/* ================= ANNOUNCEMENT EDITOR MODAL ================= */
function AnnouncementEditorModal({
  announcement,
  categories,
  onSave,
  onClose,
}: {
  announcement: Announcement | null;
  categories: Category[];
  onSave: (a: Announcement) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Announcement>(
    announcement ?? {
      id: `ann-${Date.now()}`,
      badge: "خبر تازه",
      text: "",
      linkLabel: "",
      categoryId: "",
      isActive: true,
      createdAt: new Date().toISOString().split("T")[0],
    }
  );
  const [formError, setFormError] = useState("");

  const updateField = <K extends keyof Announcement>(key: K, val: Announcement[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <AppDialog
      open={true}
      onOpenChange={(open) => !open && onClose()}
      title={announcement ? "ویرایش اعلان" : "افزودن اعلان جدید"}
      description="یک خبر کوتاه و خواندنی بنویسید تا در نوار اعلان‌های صفحه اول نمایش داده شود."
      dark={true}
    >
      <div className="space-y-4 text-xs">
        <div>
          <label className="text-neutral-400 block mb-1 font-bold">برچسب کوتاه *</label>
          <input
            type="text"
            value={form.badge}
            onChange={(e) => updateField("badge", e.target.value)}
            placeholder="مثلاً: خبر داغ، شارژ شد، اطلاعیه"
            className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="text-neutral-400 block mb-1 font-bold">متن کوتاه اعلان *</label>
          <textarea
            rows={2}
            value={form.text}
            onChange={(e) => updateField("text", e.target.value)}
            placeholder="مثلاً: برای خریدهای بالای ۲ میلیون تومن ارسال رایگان شده!"
            className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none resize-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">متن دکمه لینک (اختیاری)</label>
            <input
              type="text"
              value={form.linkLabel ?? ""}
              onChange={(e) => updateField("linkLabel", e.target.value)}
              placeholder="مثلاً: ببینمشون"
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-neutral-400 block mb-1 font-bold">لینک به دسته (اختیاری)</label>
            <select
              value={form.categoryId ?? ""}
              onChange={(e) => updateField("categoryId", e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-neutral-900 border border-white/10 text-white outline-none"
            >
              <option value="">بدون لینک</option>
              <option value="all">همه محصولات</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
          <span className="font-bold text-white">نمایش در صفحه اول</span>
          <Switch
            checked={form.isActive}
            onCheckedChange={(checked) => updateField("isActive", checked)}
            ariaLabel="نمایش اعلان در صفحه اول"
            dark
          />
        </div>

        {formError && (
          <p className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-xs text-rose-200" role="alert">
            {formError}
          </p>
        )}

        <Button
          onClick={() => {
            if (form.badge.trim().length < 2) {
              setFormError("برچسب اعلان را وارد کنید");
              return;
            }
            if (form.text.trim().length < 5) {
              setFormError("متن اعلان باید حداقل ۵ حرف باشد");
              return;
            }
            setFormError("");
            onSave({
              ...form,
              badge: form.badge.trim(),
              text: form.text.trim(),
              linkLabel: form.linkLabel?.trim() || undefined,
              categoryId: form.categoryId || undefined,
            });
          }}
          className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 mt-2"
        >
          <Save size={18} />
          <span>ذخیره اعلان</span>
        </Button>
      </div>
    </AppDialog>
  );
}
