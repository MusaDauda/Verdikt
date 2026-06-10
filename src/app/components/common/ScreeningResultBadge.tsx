import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { useEffect } from "react";
import type { Recommendation } from "../../chain/types";

interface Props {
  score: number;
  recommendation: Recommendation;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

const REC_COPY: Record<Recommendation, string> = {
  reject: "Reject",
  interview: "Interview",
  strong_hire: "Strong hire",
};

function scoreColor(score: number) {
  if (score < 40) return "var(--danger)";
  if (score < 75) return "var(--warning)";
  return "var(--success)";
}

export function ScreeningResultBadge({ score, recommendation, size = "md", animated = true }: Props) {
  const sizes = {
    sm: { box: 72, num: 28, label: 9 },
    md: { box: 120, num: 48, label: 10 },
    lg: { box: 168, num: 72, label: 11 },
  }[size];

  const mv = useMotionValue(animated ? 0 : score);
  const rounded = useTransform(mv, (v) => Math.round(v));

  useEffect(() => {
    if (!animated) return;
    const controls = animate(mv, score, { duration: 1.1, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [animated, mv, score]);

  const color = scoreColor(score);
  const ringPct = score / 100;
  const circ = 2 * Math.PI * 44;

  return (
    <div className="inline-flex flex-col items-center gap-[10px]">
      <div className="relative grid place-items-center" style={{ width: sizes.box, height: sizes.box }}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" width={sizes.box} height={sizes.box}>
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--border-soft)" strokeWidth="3" />
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - ringPct) }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="flex flex-col items-center">
          <motion.span
            className="tabular"
            style={{ fontFamily: "var(--font-mono)", fontSize: sizes.num, fontWeight: 600, color: "var(--text)", lineHeight: 1 }}
          >
            {rounded}
          </motion.span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: sizes.label, color: "var(--text-faint)", letterSpacing: "0.18em", marginTop: 6 }}>
            / 100
          </span>
        </div>
      </div>
      <span
        className="inline-flex items-center gap-[6px] rounded-full"
        style={{
          padding: "4px 10px",
          background: "rgba(110,86,207,0.10)",
          color: "#C3B4F2",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.06em",
        }}
      >
        <span style={{ width: 5, height: 5, borderRadius: 999, background: color }} />
        {REC_COPY[recommendation]}
      </span>
    </div>
  );
}
