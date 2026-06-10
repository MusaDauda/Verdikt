import { motion } from "motion/react";
import type { AppStatus, JobStatus } from "../../chain/types";

type Status = AppStatus | JobStatus;

const STATUS_COLOR: Record<Status, { dot: string; text: string; bg: string; pulse: boolean }> = {
  Pending: { dot: "var(--warning)", text: "#F5C97F", bg: "rgba(245,166,35,0.10)", pulse: true },
  Screening: { dot: "var(--primary)", text: "#C3B4F2", bg: "rgba(110,86,207,0.14)", pulse: true },
  Screened: { dot: "var(--primary)", text: "#C3B4F2", bg: "rgba(110,86,207,0.14)", pulse: false },
  Accepted: { dot: "var(--success)", text: "#7FCFAA", bg: "rgba(48,164,108,0.10)", pulse: false },
  Rejected: { dot: "var(--danger)", text: "#F09294", bg: "rgba(229,72,77,0.10)", pulse: false },
  Open: { dot: "var(--success)", text: "#7FCFAA", bg: "rgba(48,164,108,0.10)", pulse: false },
  Closed: { dot: "var(--text-faint)", text: "var(--text-muted)", bg: "rgba(155,161,166,0.08)", pulse: false },
};

const LABEL: Record<Status, string> = {
  Pending: "Pending",
  Screening: "Screening…",
  Screened: "Screened",
  Accepted: "Accepted",
  Rejected: "Rejected",
  Open: "Open",
  Closed: "Closed",
};

export function StatusPill({ status, size = "sm" }: { status: Status; size?: "sm" | "md" }) {
  const c = STATUS_COLOR[status];
  const padX = size === "md" ? 10 : 8;
  const padY = size === "md" ? 5 : 3;
  const fontSize = size === "md" ? 12 : 11;
  return (
    <span
      className="inline-flex items-center gap-[6px] rounded-full"
      style={{
        padding: `${padY}px ${padX}px ${padY}px ${padX - 2}px`,
        background: c.bg,
        color: c.text,
        fontFamily: "var(--font-mono)",
        fontSize,
        fontWeight: 500,
        letterSpacing: "0.04em",
      }}
    >
      <span className="relative grid place-items-center" style={{ width: 8, height: 8 }}>
        <span className="absolute inset-0 rounded-full" style={{ background: c.dot }} />
        {c.pulse && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ background: c.dot }}
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 2.4 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </span>
      {LABEL[status]}
    </span>
  );
}
