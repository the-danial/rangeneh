"use client";

import { useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Product, Category, useStore } from "@/store/useStore";
import HeroSlider from "@/components/home/HeroSlider";
import AnnouncementBar from "@/components/home/AnnouncementBar";
import CategoryBar from "@/components/home/CategoryBar";
import ProductSection from "@/components/home/ProductSection";
import FeaturesBar from "@/components/home/FeaturesBar";
import Footer from "@/components/Footer";
import AppDialog from "@/components/ui/AppDialog";

interface HomePageProps {
  products: Product[];
  categories: Category[];
  onProductClick: (product: Product) => void;
  onCategoryClick: (categoryId: string, subcategoryId?: string) => void;
}

export default function HomePage({ products, categories, onProductClick, onCategoryClick }: HomePageProps) {
  const [showSkinModal, setShowSkinModal] = useState(false);
  const announcements = useStore((state) => state.announcements);
  const newProducts = products.filter((product) => product.isNew).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 10);
  const featuredProducts = products.filter((product) => product.isFeatured).slice(0, 10);
  const discountedProducts = products.filter((product) => product.discountPrice && product.discountPrice < product.price && product.stock > 0).slice(0, 5);

  return (
    <div className="pb-6">
      <HeroSlider onAction={() => onCategoryClick("all")} />
      <AnnouncementBar announcements={announcements} onCategoryClick={(catId) => onCategoryClick(catId)} />
      <CategoryBar categories={categories} onCategoryClick={onCategoryClick} />

      <div className="site-container mt-8 grid gap-5 md:mt-12 lg:grid-cols-2">
        <button onClick={() => setShowSkinModal(true)} className="group flex min-h-[120px] items-center gap-4 rounded-[1.8rem] border-[1.5px] border-[color:var(--card-border)] bg-[color:var(--surface)] p-4 text-right shadow-[0_6px_20px_rgba(39,33,38,0.05)] transition hover:-translate-y-0.5 hover:border-[color:var(--card-border-hover)] hover:shadow-md md:p-6">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[1.5rem] bg-sage-100 md:h-24 md:w-24">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80" onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-sm font-black text-forest-950 md:text-lg"><Sparkles size={17} className="text-primary-600" /> پوستت چی می‌خواد؟</span>
            <p className="mt-2 text-[11px] leading-5 text-neutral-500 md:text-sm">نوع پوستت رو انتخاب کن تا دقیقاً چیزهایی که بهت میاد رو بیاریم جلو چشمت.</p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-50 text-forest-950 transition group-hover:-translate-x-1"><ArrowLeft size={17} /></span>
        </button>

        <section className="relative min-h-[190px] overflow-hidden rounded-[1.8rem] bg-forest-950 p-5 text-white shadow-lg md:p-7">
          <div className="relative z-10 max-w-md">
            <span className="text-[11px] font-bold text-[#e8ca8c]">پیشنهاد رنگی</span>
            <h2 className="mt-2 text-lg font-black leading-8 md:text-2xl">بسته‌ات رو رایگان تحویل بگیر</h2>
            <p className="mt-1 text-xs leading-6 text-white/65">برای خریدهای بالای {new Intl.NumberFormat("fa-IR").format(2000000)} تومان، ارسال مهمون مایی</p>
            <button onClick={() => onCategoryClick("cat-1")} className="mt-4 flex min-h-10 items-center gap-2 rounded-full bg-white px-4 text-xs font-bold text-forest-950 transition hover:-translate-x-1">بریم بخش پوست <ArrowLeft size={14} /></button>
          </div>
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[45px] border-primary-400/15" />
          <div className="absolute -left-4 -top-16 h-40 w-40 rounded-full bg-[#d7b56d]/10 blur-2xl" />
        </section>
      </div>

      <ProductSection title="تازه از راه رسیده‌ها" subtitle="جدیدترین چیزایی که همین تازگی رو قفسه اومدن" products={newProducts} onProductClick={onProductClick} layout="zigzag" showViewAll onViewAll={() => onCategoryClick("all")} badge="تازه" />
      {discountedProducts.length > 0 && <ProductSection title="آف‌های وسوسه‌انگیز" subtitle="تا تخفیف دارن از دستشون نده" products={discountedProducts} onProductClick={onProductClick} showViewAll onViewAll={() => onCategoryClick("all")} />}
      <ProductSection title="پیشنهادهای محبوب" subtitle="اونایی که مشتری‌هامون بیشتر از همه دوست داشتن" products={featuredProducts} onProductClick={onProductClick} layout="zigzag" showViewAll onViewAll={() => onCategoryClick("all")} />
      <FeaturesBar />
      <Footer />

      <AppDialog
        open={showSkinModal}
        onOpenChange={setShowSkinModal}
        title="الان پوستت بیشتر چه حسی داره؟"
        description="نزدیک‌ترین گزینه رو بزن تا مستقیم بری سراغ محصولات به‌دردبخورش."
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {[
            { title: "خشک و تشنه‌ست", desc: "آبرسانی عمیق برای اینکه دوباره نرم و سرحال بشه", sub: "sub-1-1" },
            { title: "براق میشه و منافذش بازه", desc: "شوینده ملایم بدون اینکه پوستت کش بیاد", sub: "sub-1-4" },
            { title: "کدر و خسته‌ست", desc: "سرم‌ها و ویتامین‌هایی که جون تازه به صورتت میدن", sub: "sub-1-3" },
            { title: "پاکسازی هفتگی می‌خواد", desc: "ماسک‌ها و اسکراب‌هایی که حال پوستت رو جا میارن", sub: "sub-1-5" },
          ].map((item) => (
            <button key={item.title} onClick={() => { setShowSkinModal(false); onCategoryClick("cat-1", item.sub); }} className="rounded-2xl border border-neutral-100 bg-white p-4 text-right transition hover:border-sage-300 hover:bg-sage-50">
              <h3 className="text-sm font-bold text-neutral-900">{item.title}</h3><p className="mt-1.5 text-[11px] leading-5 text-neutral-500">{item.desc}</p>
            </button>
          ))}
        </div>
      </AppDialog>
    </div>
  );
}
