import { useState } from "react";
import { useLeaderboard } from "../chain/useChain";
import { AddressMono } from "../components/common/AddressMono";
import { EmptyState } from "../components/common/EmptyState";
import type { Profile } from "../chain/types";

type Tab = "candidates" | "employers";

export function LeaderboardScreen() {
  const { employers, candidates } = useLeaderboard();
  const [tab, setTab] = useState<Tab>("candidates");
  const list = tab === "candidates" ? candidates : employers;

  return (
    <div className="pt-[40px]">
      <div className="flex flex-col gap-[24px]">
        <div className="flex flex-col gap-[10px]">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>REPUTATION · ON-CHAIN</span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,5vw,56px)", lineHeight: 1, letterSpacing: "-0.025em", color: "var(--text)" }}>
            Leaderboard
          </h1>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: 14.5, color: "var(--text-muted)", maxWidth: 540 }}>
            Reputation accrues from screening scores and decision outcomes. No off-chain ranking — every delta is event-emitted.
          </p>
        </div>

        <div className="flex items-center gap-[2px] self-start rounded-[10px] p-[3px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
          {(["candidates", "employers"] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)} className="rounded-[8px] px-[14px] py-[7px] transition-colors" style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, letterSpacing: "0.06em", background: tab === t ? "var(--surface-2)" : "transparent", color: tab === t ? "var(--text)" : "var(--text-muted)" }}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState title="No one on the leaderboard yet" body="The first screening result will start populating these rankings." />
        ) : (
          <div className="overflow-hidden rounded-[14px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-center justify-between gap-[14px] px-[20px] py-[12px]" style={{ borderBottom: "1px solid var(--border-soft)", fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>
              <span style={{ width: 32 }}>RANK</span>
              <span className="flex-1">IDENTITY</span>
              <span>REPUTATION</span>
            </div>
            {list.map((p, i) => (
              <Row key={p.wallet} rank={i + 1} profile={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ rank, profile }: { rank: number; profile: Profile }) {
  return (
    <div className="flex items-center justify-between gap-[14px] px-[20px] py-[14px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
      <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: rank <= 3 ? "var(--primary)" : "var(--text-muted)", width: 32, fontWeight: 600 }}>
        {String(rank).padStart(2, "0")}
      </span>
      <div className="flex flex-1 items-center gap-[12px]">
        <div className="grid place-items-center rounded-full" style={{ width: 30, height: 30, background: "linear-gradient(135deg, #9F8AF0, #5842B0)", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)" }}>
          {profile.handle.slice(0, 1).toUpperCase()}
        </div>
        <div className="flex flex-col gap-[2px]">
          <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>{profile.handle}</span>
          <AddressMono address={profile.wallet} />
        </div>
      </div>
      <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 500, color: "var(--text)" }}>{profile.reputation}</span>
    </div>
  );
}
