import { motion } from "motion/react";
import { ArrowUpRight, MapPin, Users } from "lucide-react";
import type { Job } from "../../chain/types";
import { AddressMono } from "../common/AddressMono";

interface Props {
  job: Job;
  onOpen: () => void;
  applicantsCount?: number;
}

const COMPANY_COLORS: Record<string, string> = {};
const PALETTE = ["#9F8AF0", "#7FCFAA", "#F5A623", "#E5484D", "#6EC6F0", "#E89F3C"];
function companyColor(name: string) {
  if (!COMPANY_COLORS[name]) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xfffff;
    COMPANY_COLORS[name] = PALETTE[h % PALETTE.length];
  }
  return COMPANY_COLORS[name];
}

export function JobCard({ job, onOpen, applicantsCount }: Props) {
  const accentColor = companyColor(job.company);
  const isOpen = job.status === "Open";

  return (
    <motion.button
      whileHover={{ y: -4, boxShadow: `0 20px 48px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(110,86,207,0.2)` }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      onClick={onOpen}
      className="group relative flex h-full flex-col items-start overflow-hidden rounded-[14px] text-left"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border-soft)",
        boxShadow: "0 4px 16px -6px rgba(0,0,0,0.3)",
      }}
    >
      {/* Top accent stripe */}
      <div
        className="w-full"
        style={{
          height: 3,
          background: isOpen
            ? `linear-gradient(90deg, ${accentColor}88, ${accentColor}22)`
            : "var(--border-soft)",
        }}
      />

      <div className="flex w-full flex-col gap-4 p-5">
        {/* Header row */}
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Company avatar */}
            <div
              className="grid shrink-0 place-items-center rounded-[10px]"
              style={{
                width: 38,
                height: 38,
                background: `${accentColor}14`,
                border: `1px solid ${accentColor}30`,
              }}
            >
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: accentColor }}>
                {job.company.slice(0, 1)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 500, color: "var(--text)" }}>
                {job.company}
              </span>
              <AddressMono address={job.employer} copyable={false} />
            </div>
          </div>

          {/* Status */}
          <span
            className="shrink-0 rounded-full px-2.5 py-1"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9.5,
              letterSpacing: "0.1em",
              background: isOpen ? "rgba(48,164,108,0.1)" : "rgba(155,161,166,0.08)",
              color: isOpen ? "#7FCFAA" : "var(--text-faint)",
              border: `1px solid ${isOpen ? "rgba(48,164,108,0.2)" : "var(--border-soft)"}`,
            }}
          >
            {job.status.toUpperCase()}
          </span>
        </div>

        {/* Job title */}
        <h3
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 21,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: "var(--text)",
          }}
        >
          {job.title}
        </h3>

        {/* Requirements excerpt */}
        <p
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: 13,
            lineHeight: 1.55,
            color: "var(--text-muted)",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {job.requirements}
        </p>

        {/* Footer row */}
        <div className="mt-auto flex w-full items-end justify-between gap-2 pt-2" style={{ borderTop: "1px solid var(--border-soft)" }}>
          <div className="flex flex-col gap-1">
            <span
              style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, color: "var(--text-faint)", letterSpacing: "0.16em" }}
            >
              BUDGET
            </span>
            <span
              className="tabular"
              style={{ fontFamily: "var(--font-mono)", fontSize: 19, color: "var(--text)", fontWeight: 600, letterSpacing: "-0.02em" }}
            >
              {job.tokenBudget.toLocaleString()}{" "}
              <span style={{ fontSize: 11, color: "var(--text-faint)", fontWeight: 400, letterSpacing: "0.08em" }}>STT</span>
            </span>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className="inline-flex items-center gap-1"
              style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}
            >
              <MapPin size={11} />
              {job.location}
            </span>
            {typeof applicantsCount === "number" && (
              <span
                className="inline-flex items-center gap-1"
                style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}
              >
                <Users size={10} />
                {applicantsCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Hover arrow */}
      <ArrowUpRight
        size={14}
        className="absolute right-4 top-4 opacity-0 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        style={{ color: "var(--primary)" }}
      />
    </motion.button>
  );
}
