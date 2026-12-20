import { Instagram, Phone, Mail, MapPin, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";

export default function Footer() {
  const year = new Intl.DateTimeFormat("fa-IR", { year: "numeric" }).format(new Date());
  return (
    <footer className="relative mt-14 overflow-hidden bg-forest-950 pb-32 pt-10 text-white md:mt-20 md:pt-14">
      <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-primary-500/10 blur-3xl" />
      <div className="site-container relative z-10">
        <div className="grid gap-9 md:grid-cols-[1.15fr_.85fr_1fr] md:gap-12">
          <div>
            <div className="flex items-center gap-3"><Logo size={52} /><div><h2 className="text-2xl font-black">رنگنه</h2><p className="mt-1 text-[9px] tracking-[.35em] text-[#e5c37c]" dir="ltr">RANGENEH</p></div></div>
            <p className="mt-4 max-w-md text-xs leading-7 text-white/60">تو رنگنه دنبال اینیم که خرید لوازم آرایشی و مراقبتی برات مثل گشت‌وگذار تو یه مغازه دنج و باحال باشه؛ قیمت و موجودی جلوی چشمته و الکی معطل نمی‌شی.</p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-white/75"><ShieldCheck size={15} className="text-[#e5c37c]" /> همه کالاها اصل و تاریخ‌دارن</div>
          </div>
          <div>
            <h3 className="text-sm font-black">با ما حرف بزن</h3>
            <div className="mt-4 space-y-3 text-xs text-white/60">
              <a href="tel:+989337635706" className="flex items-center gap-2.5 transition hover:text-white"><Phone size={15} className="text-primary-300" /><span dir="ltr">09337635706</span></a>
              <a href="mailto:support@rangeneh.ir" className="flex items-center gap-2.5 transition hover:text-white"><Mail size={15} className="text-primary-300" /><span dir="ltr">support@rangeneh.ir</span></a>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="flex items-center gap-2.5 transition hover:text-white"><Instagram size={15} className="text-primary-300" /> پیج اینستاگرام رنگنه</a>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-black">سر بزنی خوشحال میشیم</h3>
            <div className="mt-4 space-y-3 text-xs leading-6 text-white/60">
              <p className="flex items-start gap-2.5"><MapPin size={15} className="mt-1 shrink-0 text-primary-300" /> اصفهان، فولادشهر، محله ب۴، خیابان آفتاب، فروشگاه رنگنه</p>
              <p>هر روز از ساعت ۱۰ تا ۲۲ بازیم</p>
              <p>برای پیگیری سفارش یا مشورت خرید زنگ بزن</p>
            </div>
          </div>
        </div>
        <div className="mt-9 border-t border-white/10 pt-5 text-center text-[10px] text-white/40">© {year} رنگنه؛ با عشق برای روزهای رنگی تو</div>
      </div>
    </footer>
  );
}
