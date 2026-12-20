import { ShieldCheck, Truck, Headphones, Heart } from "lucide-react";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";

const values = [
  { icon: ShieldCheck, title: "خیالت از اصالت راحت", desc: "مشخصات، رنگ و موجودی دقیق هر کالا رو همون لحظه می‌بینی تا بی‌دغدغه انتخاب کنی." },
  { icon: Truck, title: "ارسال شفاف و بی‌دردسر", desc: "هزینه پست همون اول معلومه و برای خریدهای بالای ۲ میلیون تومن رایگان میشه." },
  { icon: Headphones, title: "همیشه در دسترسیم", desc: "هر روز از ۱۰ صبح تا ۱۰ شب تو شعبه فولادشهر (محله ب۴، خیابان آفتاب) یا با شماره ۰۹۳۳۷۶۳۵۷۰۶ کنار توئیم." },
];

export default function AboutPage() {
  return (
    <div>
      <section className="site-container pt-4 md:pt-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-100 via-[#f8f1ed] to-sage-100 px-6 py-10 text-center md:rounded-[3rem] md:py-16">
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[30px] border-white/25" />
          <Logo size={92} className="relative mx-auto md:h-28 md:w-28" />
          <h1 className="relative mt-4 text-3xl font-black tracking-tight text-forest-950 md:text-5xl">رنگنه</h1>
          <p className="relative mt-3 text-sm font-medium text-primary-800 md:text-lg">رنگی تازه، هر روزِ تو</p>
        </div>
      </section>

      <section className="site-container mt-10 grid gap-8 md:mt-16 md:grid-cols-[.85fr_1.15fr] md:items-start md:gap-16">
        <div>
          <Heart size={24} className="mb-4 text-primary-600" />
          <h2 className="text-xl font-black text-forest-950 md:text-3xl">قشنگ بودن، قرار نیست سخت باشه</h2>
          <p className="mt-4 text-xs leading-7 text-neutral-600 md:text-sm md:leading-8">رنگنه از همین ایده ساده شروع شد که پیدا کردن یه کرم خوب یا یه رژ لب خوش‌رنگ نباید تبدیل به معما بشه. چه آنلاین سفارش بدی و چه حضوری بیای فروشگاهمون تو فولادشهر، همیشه همون چیزی رو می‌گیری که واقعاً به کارت میاد.</p>
        </div>
        <div className="space-y-3">
          {values.map((value) => {
            const Icon = value.icon;
            return <article key={value.title} className="flex gap-4 rounded-2xl border border-neutral-200/50 bg-white p-4 shadow-sm md:p-5"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600"><Icon size={20} /></div><div><h3 className="text-sm font-bold text-neutral-900">{value.title}</h3><p className="mt-1.5 text-[11px] leading-6 text-neutral-500 md:text-xs">{value.desc}</p></div></article>;
          })}
        </div>
      </section>
      <Footer />
    </div>
  );
}
