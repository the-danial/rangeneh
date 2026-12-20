import { forwardRef, type ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

const variants = {
  primary: "bg-forest-950 text-white shadow-sm hover:bg-sage-800",
  secondary: "border border-neutral-200 bg-white text-neutral-800 hover:border-primary-300 hover:bg-primary-50",
  ghost: "bg-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900",
  danger: "bg-rose-50 text-rose-700 hover:bg-rose-100",
};

const sizes = {
  sm: "min-h-9 px-3 text-[11px]",
  md: "min-h-11 px-4 text-xs",
  lg: "min-h-12 px-5 text-sm",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ className = "", variant = "primary", size = "md", type = "button", ...props }, ref) {
  return <button ref={ref} type={type} className={`inline-flex items-center justify-center gap-2 rounded-full font-bold transition duration-200 active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
});

export default Button;
