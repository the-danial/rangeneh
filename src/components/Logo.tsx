import { useId } from "react";

export default function Logo({
  size = 40,
  className = "",
  variant = "gradient",
}: {
  size?: number;
  className?: string;
  variant?: "gradient" | "gold" | "monochrome";
}) {
  const uid = useId().replace(/:/g, "");
  const roseId = `rangeneh-rose-${uid}`;
  const goldId = `rangeneh-gold-${uid}`;
  const shineId = `rangeneh-shine-${uid}`;
  const monochrome = variant === "monochrome";
  const gold = variant === "gold";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={roseId} x1="28" y1="38" x2="104" y2="122" gradientUnits="userSpaceOnUse">
          <stop stopColor={monochrome ? "currentColor" : gold ? "#E7C77F" : "#F4A7B8"} />
          <stop offset="0.48" stopColor={monochrome ? "currentColor" : gold ? "#C79A45" : "#C85D7B"} />
          <stop offset="1" stopColor={monochrome ? "currentColor" : gold ? "#8F682D" : "#71324F"} />
        </linearGradient>
        <linearGradient id={goldId} x1="52" y1="24" x2="105" y2="113" gradientUnits="userSpaceOnUse">
          <stop stopColor={monochrome ? "currentColor" : "#FFF0BE"} />
          <stop offset="0.45" stopColor={monochrome ? "currentColor" : "#D9B66A"} />
          <stop offset="1" stopColor={monochrome ? "currentColor" : "#9C7136"} />
        </linearGradient>
        <linearGradient id={shineId} x1="42" y1="60" x2="67" y2="112" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity={monochrome ? "0" : "0.72"} />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* A playful, unmistakable mascara silhouette. */}
      <g transform="rotate(-10 51 91)">
        <rect x="28" y="59" width="47" height="65" rx="19" fill={`url(#${roseId})`} />
        <rect x="31" y="56" width="41" height="13" rx="6.5" fill={`url(#${goldId})`} />
        <path d="M39 72C39 68 42 66 46 66H50V113C50 116 47 117 44 115C40 112 39 106 39 99V72Z" fill={`url(#${shineId})`} />
        <path d="M51 86C57 80 64 82 64 88C64 95 56 100 51 105C46 100 39 95 39 88C39 82 46 80 51 86Z" fill="white" fillOpacity={monochrome ? "0.18" : "0.82"} />
      </g>

      {/* Wand and fan-shaped brush: the bristles also read as an eyelash. */}
      <path d="M78 111L96 48" stroke={`url(#${goldId})`} strokeWidth="8" strokeLinecap="round" />
      <path d="M74 112L82 116L91 88L83 85L74 112Z" fill={`url(#${roseId})`} />
      <path d="M96 48C91 35 93 20 106 13C105 28 112 38 103 50L96 48Z" fill={`url(#${roseId})`} />
      <path d="M97 43L82 34M99 36L85 25M102 29L92 17M101 47L86 46M105 39L116 28M106 31L115 19" stroke={`url(#${goldId})`} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M79 59C93 64 110 60 120 49" stroke={`url(#${roseId})`} strokeWidth="3" strokeLinecap="round" opacity="0.75" />

      {/* Tiny cosmetic sparkles. */}
      <path d="M27 31C28.8 38.2 31.8 41.2 39 43C31.8 44.8 28.8 47.8 27 55C25.2 47.8 22.2 44.8 15 43C22.2 41.2 25.2 38.2 27 31Z" fill={`url(#${goldId})`} />
      <path d="M113 77C114.2 81.8 116.2 83.8 121 85C116.2 86.2 114.2 88.2 113 93C111.8 88.2 109.8 86.2 105 85C109.8 83.8 111.8 81.8 113 77Z" fill={`url(#${roseId})`} />
      <circle cx="113" cy="106" r="3.5" fill={`url(#${goldId})`} />
    </svg>
  );
}
