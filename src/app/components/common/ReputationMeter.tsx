import { motion } from "motion/react";

interface Props {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function ReputationMeter({ score, label = "Reputation", size = "md" }: Props) {
  const dims = { sm: { num: 22, h: 4 }, md: { num: 34, h: 5 }, lg: { num: 56, h: 6 } }[size];
  const pct = Math.max(2, Math.min(100, score));

  return (
    <div className="flex flex-col gap-[10px]">
      <div className="flex items-baseline gap-[8px]">
        <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: dims.num, fontWeight: 600, color: "var(--text)", lineHeight: 1 }}>
          {score}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>
          {label.toUpperCase()}
        </span>
      </div>
      <div className="relative w-full overflow-hidden rounded-full" style={{ height: dims.h, background: "var(--surface-2)" }}>
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: "linear-gradient(90deg, #9F8AF0, #6E56CF)" }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}
