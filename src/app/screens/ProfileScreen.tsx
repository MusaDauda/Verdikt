import { useEffect, useState } from "react";
import { useWallet } from "../chain/useWallet";
import { useApplicationsByCandidate, useJob, useJobsByEmployer, useProfile } from "../chain/useChain";
import { ReputationMeter } from "../components/common/ReputationMeter";
import { AddressMono } from "../components/common/AddressMono";
import { StatusPill } from "../components/common/StatusPill";
import { EmptyState } from "../components/common/EmptyState";
import { ExplorerLink } from "../components/common/ExplorerLink";
import type { Address } from "../chain/types";

export function ProfileScreen({ addr }: { addr?: string }) {
  const { address } = useWallet();
  const target = (addr ?? address) as Address | null;
  const profile = useProfile(target);
  const apps = useApplicationsByCandidate(target);
  const jobs = useJobsByEmployer(target);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!target) return <div className="pt-[60px]"><EmptyState title="Connect a wallet to see your profile" /></div>;
  if (!profile) return <div className="pt-[60px]"><EmptyState title="No profile yet" body="Pick a role on the Role Select screen to create one." /></div>;

  return (
    <div className="pt-[36px]">
      <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-[18px]">
          {/* identity header */}
          <div className="relative flex items-center gap-[24px] overflow-hidden rounded-[16px] p-[28px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="grid place-items-center rounded-full" style={{ width: 84, height: 84, background: "linear-gradient(135deg, #9F8AF0, #5842B0)", fontFamily: "var(--font-mono)", fontSize: 32, color: "var(--text)" }}>
              {profile.handle.slice(0, 1).toUpperCase()}
            </div>
            <div className="flex flex-col gap-[8px]">
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>{profile.role.toUpperCase()} · ON-CHAIN PROFILE</span>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: 44, lineHeight: 1, letterSpacing: "-0.02em", color: "var(--text)" }}>{profile.handle}</h1>
              <AddressMono address={profile.wallet} short={false} />
            </div>
          </div>

          {/* skills / company */}
          <div className="rounded-[14px] p-[20px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>{profile.role === "employer" ? "COMPANY" : "SKILLS"}</span>
            <p className="mt-[10px]" style={{ fontFamily: "var(--font-sans)", fontSize: 14.5, lineHeight: 1.55, color: "var(--text)" }}>{profile.skills}</p>
            <div className="mt-[16px] flex items-center gap-[14px]" style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>
              <span>experienceHash · {profile.experienceHash.slice(0, 12)}…</span>
              <span>·</span>
              <span>created · {new Date(profile.createdAt).toLocaleString()}</span>
            </div>
          </div>

          {/* history */}
          <div className="flex flex-col gap-[10px] rounded-[14px] p-[20px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text)" }}>{profile.role === "employer" ? "Posted jobs" : "Application history"}</span>
            {profile.role === "employer" ? (
              jobs.length === 0 ? (
                <EmptyState title="No jobs posted yet" />
              ) : (
                <ul className="flex flex-col">
                  {jobs.map((j) => (
                    <li key={j.id} className="flex items-center justify-between gap-[14px] py-[12px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
                      <div className="flex flex-col gap-[2px]">
                        <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>{j.title}</span>
                        <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>Job #{j.id} · {new Date(j.postedAt).toLocaleDateString()}</span>
                      </div>
                      <StatusPill status={j.status} />
                    </li>
                  ))}
                </ul>
              )
            ) : apps.length === 0 ? (
              <EmptyState title="No applications yet" />
            ) : (
              <ul className="flex flex-col">
                {apps.map((a) => (
                  <HistoryAppRow key={a.id} app={a} />
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-[14px]">
          <div className="rounded-[14px] p-[20px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <ReputationMeter score={profile.reputation} size="lg" />
            <p className="mt-[10px]" style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>
              Reputation compounds from screening scores and decision outcomes on-chain.
            </p>
          </div>
          <div className="rounded-[14px] p-[20px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>NETWORK</span>
            <p className="mt-[6px]" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)" }}>SOMNIA TESTNET · 50312</p>
            <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>shannon-explorer.somnia.network</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function HistoryAppRow({ app }: { app: ReturnType<typeof useApplicationsByCandidate>[number] }) {
  const job = useJob(app.jobId);
  return (
    <li className="flex flex-wrap items-center justify-between gap-[10px] py-[12px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
      <div className="flex min-w-0 flex-col gap-[2px]">
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>{job?.title ?? "—"}</span>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>{job?.company}</span>
      </div>
      <div className="flex items-center gap-[12px]">
        {app.screening?.done && (
          <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 16, color: "var(--text)" }}>{app.screening.score}<span style={{ fontSize: 10, color: "var(--text-faint)" }}>/100</span></span>
        )}
        <StatusPill status={app.status} />
        {app.screening?.resultTxHash && <ExplorerLink txHash={app.screening.resultTxHash} />}
      </div>
    </li>
  );
}
