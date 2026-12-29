"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const slides = [
  {
    id: "skin",
    badge: "روتین حالِ خوب",
    title: "پوستت قرار نیست بی‌حوصله باشه",
    subtitle: "سرم‌ها و آبرسان‌هایی که واقعاً به پوستت میاد و سنگینش نمی‌کنه",
    button: "ببینمشون",
    background: "linear-gradient(120deg,#dce9df 0%,#a9c3af 100%)",
    color: "#173c34",
    wash: "#b8cfbc",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1000&q=85",
  },
  {
    id: "makeup",
    badge: "تازه‌های آرایشی",
    title: "یه کوچولو رنگ، کلی حالِ قشنگ",
    subtitle: "رژ لب و سایه‌هایی با بافت نرم که از صبح تا شب تکون نمی‌خورن",
    button: "بگرد و پیدا کن",
    background: "linear-gradient(120deg,#f8e6eb 0%,#e7b3c1 100%)",
    color: "#592b3b",
    wash: "#ecc0cb",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=1000&q=85",
  },
  {
    id: "perfume",
    badge: "عطر و ادکلن",
    title: "بویی که اسمت رو یاد آدم‌ها می‌ندازه",
    subtitle: "از رایحه‌های خنک و گلی تا عطرهای گرم و موندگار برای هر سلیقه",
    button: "عطرها رو ببین",
    background: "linear-gradient(120deg,#f3e8d8 0%,#d9bd98 100%)",
    color: "#4e372f",
    wash: "#dfc6a5",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=1000&q=85",
  },
  {
    id: "hair",
    badge: "مراقبت مو",
    title: "موهایی که خودشون حرف می‌زنن",
    subtitle: "شامپو، ماسک و سرم‌هایی که مو رو نرم می‌کنن، بدون اینکه سنگینش کنن",
    button: "مراقبت مو",
    background: "linear-gradient(120deg,#efe6f4 0%,#c9b3d8 100%)",
    color: "#3d2a4a",
    wash: "#d8c6e6",
    image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=1000&q=85",
  },
  {
    id: "gift",
    badge: "هدیه و ست",
    title: "یه جعبه که حالِ طرف رو عوض کنه",
    subtitle: "ست‌های آماده و بسته‌بندی کادویی برای وقتی که نمی‌دونی چی ببری",
    button: "هدیه‌ها رو ببین",
    background: "linear-gradient(120deg,#f8efe2 0%,#e4c48a 100%)",
    color: "#4a3820",
    wash: "#ead3a4",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1000&q=85",
  },
];

export default function HeroSlider({ onAction }: { onAction?: () => void }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const touchStart = useRef<number | null>(null);
  const touchDelta = useRef(0);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const interval = setInterval(() => setCurrent((value) => (value + 1) % slides.length), 5500);
    return () => clearInterval(interval);
  }, [paused, reduceMotion]);

  const go = (direction: number) => {
    setCurrent((value) => (value + direction + slides.length) % slides.length);
  };

  const slide = slides[current];
  return (
    <section
      className="site-container pt-3 md:pt-6"
      aria-roledescription="carousel"
      aria-label="پیشنهادهای رنگنه"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="relative h-[250px] touch-pan-y overflow-hidden rounded-[1.8rem] shadow-[0_18px_45px_rgba(39,33,38,.09)] sm:h-[300px] md:h-[390px] md:rounded-[2.5rem]"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null;
          touchDelta.current = 0;
          setPaused(true);
        }}
        onTouchMove={(event) => {
          if (touchStart.current == null) return;
          touchDelta.current = event.touches[0].clientX - touchStart.current;
        }}
        onTouchEnd={() => {
          if (Math.abs(touchDelta.current) > 48) go(touchDelta.current > 0 ? -1 : 1);
          touchStart.current = null;
          touchDelta.current = 0;
          setPaused(false);
        }}
        onTouchCancel={() => {
          touchStart.current = null;
          setPaused(false);
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={slide.id} className="absolute inset-0 flex items-stretch" style={{ background: slide.background }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : .35 }}>
            <div className="relative z-10 flex w-[60%] flex-col items-start justify-center px-5 py-6 sm:px-8 md:w-[55%] md:px-14">
              <span className="mb-3 rounded-full border border-white/30 bg-white/20 px-3 py-1 text-[10px] font-bold backdrop-blur-sm md:text-xs" style={{ color: slide.color }}>{slide.badge}</span>
              <h2 className="text-balance text-[22px] font-black leading-[1.45] tracking-tight sm:text-3xl md:text-5xl md:leading-[1.35]" style={{ color: slide.color }}>{slide.title}</h2>
              <p className="mt-2 hidden max-w-md text-xs leading-6 opacity-75 sm:block md:mt-3 md:text-sm" style={{ color: slide.color }}>{slide.subtitle}</p>
              <button onClick={onAction} className="mt-4 flex min-h-10 items-center gap-2 rounded-full bg-charcoal-950 px-4 text-[11px] font-bold text-white shadow-lg transition hover:-translate-x-1 md:mt-6 md:min-h-12 md:px-6 md:text-sm">
                {slide.button}<ArrowLeft size={15} />
              </button>
            </div>
            <div className="absolute inset-y-0 left-0 w-[49%] md:w-[52%]">
              <img src={slide.image} alt="" onError={(event) => { event.currentTarget.src = "/product-placeholder.svg"; }} className="h-full w-full object-cover" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to left,transparent 35%,${slide.wash} 100%)` }} />
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/10 px-2 py-1.5 backdrop-blur-sm">
          {slides.map((item, index) => <button key={item.id} onClick={() => setCurrent(index)} className={`h-1.5 rounded-full transition-all ${index === current ? "w-6 bg-white" : "w-1.5 bg-white/55 hover:bg-white"}`} aria-label={`نمایش اسلاید ${index + 1} از ${slides.length}`} aria-current={index === current} />)}
        </div>
      </div>
    </section>
  );
}
