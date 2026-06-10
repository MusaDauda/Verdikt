import type * as React from "react";
import { Briefcase, FileText, Sparkles, CheckCircle2, XCircle, User, TrendingUp } from "lucide-react";
import type { ChainEvent } from "../../chain/types";
import { ExplorerLink } from "../common/ExplorerLink";

interface Props { event: ChainEvent; now: number }

export function ActivityFeedItem({ event, now }: Props) {
  const meta = describe(event);
  return (
    <div className="flex items-start gap-[12px] py-[12px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
      <div className="grid place-items-center rounded-full" style={{ width: 26, height: 26, background: "var(--surface-2)", color: meta.color }}>
        {meta.icon}
      </div>
      <div className="flex flex-1 flex-col gap-[2px]">
        <div className="flex items-center gap-[10px]">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.16em" }}>{meta.kind}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>· {timeAgo(now - event.at)}</span>
        </div>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text)" }}>{meta.text}</span>
      </div>
      {"txHash" in event && event.txHash && <ExplorerLink txHash={event.txHash} />}
    </div>
  );
}

function describe(e: ChainEvent): { icon: React.ReactNode; color: string; kind: string; text: string } {
  if (e.kind === "ApplicationSubmitted") return { icon: <FileText size={13} />, color: "var(--warning)", kind: "APPLICATION", text: `Application #${e.appId} submitted` };
  if (e.kind === "ScreeningRequested") return { icon: <Sparkles size={13} />, color: "var(--primary)", kind: "SCREENING", text: `Agent requested for #${e.appId}` };
  if (e.kind === "ScreeningCompleted") return { icon: <Sparkles size={13} />, color: "var(--primary)", kind: "SCREENED", text: `Score ${e.score}/100 — ${e.recommendation}` };
  if (e.kind === "JobPosted") return { icon: <Briefcase size={13} />, color: "var(--text-muted)", kind: "JOB", text: `New job posted` };
  if (e.kind === "DecisionMade") return { icon: e.accepted ? <CheckCircle2 size={13} /> : <XCircle size={13} />, color: e.accepted ? "var(--success)" : "var(--danger)", kind: "DECISION", text: `Application #${e.appId} ${e.accepted ? "accepted" : "rejected"}` };
  if (e.kind === "ReputationUpdated") return { icon: <TrendingUp size={13} />, color: "var(--success)", kind: "REPUTATION", text: `Reputation now ${e.newScore}` };
  return { icon: <User size={13} />, color: "var(--text-muted)", kind: "PROFILE", text: `Profile created` };
}

function timeAgo(ms: number) {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.round(m / 60)}h ago`;
}
