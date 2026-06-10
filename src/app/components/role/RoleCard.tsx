import { motion } from "motion/react";
import { ArrowRight, Briefcase, User } from "lucide-react";
import type { Role } from "../../chain/types";

interface Props {
  role: Role;
  onSelect: () => void;
  selected?: boolean;
}

const COPY: Record<Role, { title: string; body: string; bullets: string[] }> = {
  employer: {
    title: "Hire as Employer",
    body: "Post a role, fund it in STT, and let the on-chain agent rank every applicant against your criteria — before you read a single resume.",
    bullets: ["Post jobs with screening criteria", "Receive AI-ranked applicants on-chain", "Accept or reject in one tx"],
  },
  candidate: {
    title: "Apply as Candidate",
    body: "Build a wallet-linked profile, apply to any role, and watch your screening score land on-chain in seconds. Reputation compounds across applications.",
    bullets: ["Apply with one signature", "See your screening score in ~4s", "Reputation grows with every cycle"],
  },
};

export function RoleCard({ role, onSelect, selected }: Props) {
  const c = COPY[role];
  const Icon = role === "employer" ? Briefcase : User;
  return (
    <motion.button
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      onClick={onSelect}
      className="group relative flex h-full flex-col items-start gap-[20px] overflow-hidden rounded-[18px] p-[28px] text-left cursor-pointer"
      style={{
        background: "var(--surface)",
        border: `1px solid ${selected ? "var(--primary)" : "var(--border-soft)"}`,
        boxShadow: selected ? "0 0 0 4px var(--primary-glow)" : "none",
        transition: "box-shadow 220ms, border-color 220ms",
      }}
    >
      {/* corner glow */}
      <div
        className="pointer-events-none absolute -right-[80px] -top-[80px] h-[260px] w-[260px] rounded-full opacity-0 transition-opacity group-hover:opacity-100"
        style={{ background: "radial-gradient(circle, rgba(110,86,207,0.22) 0%, transparent 65%)" }}
      />

      <div className="flex w-full items-center justify-between">
        <div className="grid place-items-center rounded-[10px]" style={{ width: 42, height: 42, background: "var(--surface-2)", color: "var(--primary)" }}>
          <Icon size={18} />
        </div>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>
          {role === "employer" ? "ROLE · HIRE" : "ROLE · APPLY"}
        </span>
      </div>

      <div className="flex flex-col gap-[10px]">
        <span style={{ fontFamily: "var(--font-display)", fontSize: 32, lineHeight: 1.05, letterSpacing: "-0.02em", color: "var(--text)" }}>{c.title}</span>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 14.5, lineHeight: 1.55, color: "var(--text-muted)" }}>{c.body}</span>
      </div>

      <ul className="flex flex-col gap-[8px]">
        {c.bullets.map((b) => (
          <li key={b} className="flex items-center gap-[10px]" style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)" }}>
            <span style={{ width: 4, height: 4, borderRadius: 999, background: "var(--primary)" }} />
            {b}
          </li>
        ))}
      </ul>

      <span className="mt-auto inline-flex items-center gap-[8px] pt-[12px]" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--primary)", letterSpacing: "0.04em" }}>
        Continue <ArrowRight size={13} />
      </span>
    </motion.button>
  );
}
