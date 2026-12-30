import { Truck, ShieldCheck, RefreshCw, Headphones } from "lucide-react";

const features = [
  { icon: Truck, title: "ارسال رایگان", desc: "برای خریدهای بالای ۲ میلیون تومن", color: "bg-sage-100 text-sage-700" },
  { icon: ShieldCheck, title: "اصل بودنش حتمیه", desc: "تک‌تک محصولات از نظر اصالت چک می‌شن", color: "bg-primary-100 text-primary-700" },
  { icon: RefreshCw, title: "۷ روز مهلت برگشت", desc: "نظرت عوض شد؟ با پلمپ سالم پس می‌گیریم", color: "bg-amber-100 text-amber-800" },
  { icon: Headphones, title: "مشاوره رفیقانه", desc: "موندی چی بگیری؟ زنگ بزن با هم انتخاب کنیم", color: "bg-nude-100 text-nude-700" },
];

export default function FeaturesBar() {
  return (
    <section className="site-container mt-12 md:mt-16" aria-label="خدمات رنگنه">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          return <div key={feature.title} className="flex items-center gap-3 rounded-2xl border-[1.5px] border-[color:var(--card-border)] bg-[color:var(--surface)] p-3.5 shadow-[0_6px_18px_rgba(39,33,38,0.04)] md:p-5"><div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${feature.color}`}><Icon size={19} /></div><div><h3 className="text-[11px] font-black text-neutral-900 md:text-sm">{feature.title}</h3><p className="mt-1 text-[9px] leading-4 text-neutral-500 md:text-[11px]">{feature.desc}</p></div></div>;
        })}
      </div>
    </section>
  );
}
