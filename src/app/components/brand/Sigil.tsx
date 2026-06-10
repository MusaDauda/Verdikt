interface Props {
  size?: number;
  className?: string;
}
/** VERDIKT sigil — geometric V mark built on a strict grid (logosystem.co aesthetic). */
export function Sigil({ size = 22, className }: Props) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
      <defs>
        <linearGradient id="vk-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#9F8AF0" />
          <stop offset="100%" stopColor="#6E56CF" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="23" height="23" rx="6" fill="none" stroke="currentColor" opacity="0.18" />
      <path d="M5 6.5 L12 18 L19 6.5" fill="none" stroke="url(#vk-g)" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" />
      <circle cx="12" cy="18" r="1.5" fill="#6E56CF" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-[10px] ${className ?? ""}`}>
      <Sigil size={22} />
      <span
        className="tabular"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: "0.18em",
          color: "var(--text)",
        }}
      >
        VERDIKT
      </span>
    </div>
  );
}
