import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  full?: boolean;
}

const SIZE: Record<Size, { padX: number; padY: number; fontSize: number; gap: number; height: number }> = {
  sm: { padX: 12, padY: 6, fontSize: 13, gap: 6, height: 32 },
  md: { padX: 16, padY: 9, fontSize: 14, gap: 8, height: 40 },
  lg: { padX: 22, padY: 13, fontSize: 15, gap: 10, height: 52 },
};

function styleFor(variant: Variant, disabled: boolean): React.CSSProperties {
  if (variant === "primary") {
    return {
      background: disabled ? "var(--primary-muted)" : "var(--primary)",
      color: "var(--text)",
      boxShadow: disabled ? "none" : "0 0 0 1px rgba(255,255,255,0.06) inset, 0 8px 20px -8px rgba(110,86,207,0.6)",
    };
  }
  if (variant === "outline") {
    return { background: "transparent", color: "var(--text)", boxShadow: "0 0 0 1px var(--border-strong) inset" };
  }
  if (variant === "danger") {
    return { background: "rgba(229,72,77,0.12)", color: "#F09294", boxShadow: "0 0 0 1px rgba(229,72,77,0.4) inset" };
  }
  return { background: "transparent", color: "var(--text-muted)" };
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "primary", size = "md", loading, disabled, iconLeft, iconRight, full, className, children, ...rest },
  ref,
) {
  const s = SIZE[size];
  const dis = !!disabled || !!loading;
  return (
    <button
      ref={ref}
      disabled={dis}
      className={`group relative inline-flex items-center justify-center rounded-[10px] font-medium transition-all duration-150 active:translate-y-[1px] disabled:cursor-not-allowed ${full ? "w-full" : ""} ${className ?? ""}`}
      style={{
        padding: `${s.padY}px ${s.padX}px`,
        fontSize: s.fontSize,
        gap: s.gap,
        minHeight: s.height,
        fontFamily: "var(--font-sans)",
        letterSpacing: "-0.005em",
        ...styleFor(variant, dis),
      }}
      {...rest}
    >
      {loading ? <Loader2 size={s.fontSize + 2} className="animate-spin" /> : iconLeft}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  );
});
