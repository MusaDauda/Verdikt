import { useEffect, useState } from "react";
import { ArrowRight, Briefcase } from "lucide-react";
import { useApplicationsByCandidate, useEvents, useJob, useJobs, useProfile } from "../../chain/useChain";
import { useWallet } from "../../chain/useWallet";
import { useRouter } from "../../router/RouterContext";
import { StatusPill } from "../common/StatusPill";
import { ReputationMeter } from "../common/ReputationMeter";
import { AddressMono } from "../common/AddressMono";
import { EmptyState } from "../common/EmptyState";
import { Button } from "../common/Button";
import { ActivityFeedItem } from "./ActivityFeedItem";
import { ExplorerLink } from "../common/ExplorerLink";

export function CandidateDashboard() {
  const { address } = useWallet();
  const profile = useProfile(address);
  const apps = useApplicationsByCandidate(address);
  const events = useEvents(8);
  const allJobs = useJobs();
  const { navigate } = useRouter();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const recommended = allJobs.filter((j) => j.status === "Open" && !apps.some((a) => a.jobId === j.id)).slice(0, 3);

  return (
    <div className="pt-[36px]">
      <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-[18px]">
          {/* greeting + reputation */}
          <div className="flex flex-col gap-[20px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-end justify-between gap-[18px]">
              <div className="flex flex-col gap-[6px]">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>CANDIDATE DASHBOARD</span>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 38, lineHeight: 1, letterSpacing: "-0.02em", color: "var(--text)" }}>
                  {profile?.handle ? `gm, ${profile.handle.split(".")[0]}` : "Welcome"}
                </h1>
                <AddressMono address={address!} />
              </div>
              <ReputationMeter score={profile?.reputation ?? 0} size="lg" />
            </div>
          </div>

          {/* applications */}
          <div className="flex flex-col gap-[12px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text)" }}>My applications</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>{apps.length} on-chain</span>
            </div>
            {apps.length === 0 ? (
              <EmptyState
                title="You haven't applied to anything yet"
                body="Pick a role from the job board. Your screening score lands on-chain seconds after you apply."
                action={<Button onClick={() => navigate({ name: "jobs" })}>Browse open jobs</Button>}
                icon={<Briefcase size={20} />}
              />
            ) : (
              <ul className="flex flex-col">
                {apps.map((a) => (
                  <AppRow key={a.id} app={a} onOpen={() => navigate({ name: "job", id: a.jobId })} />
                ))}
              </ul>
            )}
          </div>

          {/* recommended */}
          {recommended.length > 0 && (
            <div className="flex flex-col gap-[14px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
              <div className="flex items-center justify-between">
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text)" }}>Open roles for you</span>
                <button onClick={() => navigate({ name: "jobs" })} className="inline-flex items-center gap-[4px]" style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--primary)", letterSpacing: "0.06em" }}>
                  ALL JOBS <ArrowRight size={11} />
                </button>
              </div>
              <ul className="flex flex-col">
                {recommended.map((j) => (
                  <li key={j.id} className="flex items-center justify-between gap-[14px] py-[12px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
                    <button onClick={() => navigate({ name: "job", id: j.id })} className="flex min-w-0 flex-col gap-[3px] text-left">
                      <span style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)" }}>{j.title}</span>
                      <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>{j.company} · {j.location}</span>
                    </button>
                    <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--text)" }}>{j.tokenBudget.toLocaleString()} <span style={{ fontSize: 10, color: "var(--text-faint)" }}>STT</span></span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-[14px]">
          <div className="rounded-[16px] p-[20px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>LIVE ACTIVITY</span>
            <div className="mt-[8px]">
              {events.length === 0 ? <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>Quiet on-chain right now.</span> : events.map((e, i) => <ActivityFeedItem key={i} event={e} now={now} />)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function AppRow({ app, onOpen }: { app: ReturnType<typeof useApplicationsByCandidate>[number]; onOpen: () => void }) {
  const job = useJob(app.jobId);
  return (
    <li className="flex flex-wrap items-center justify-between gap-[14px] py-[14px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-[12px] text-left">
        <div className="grid place-items-center rounded-[8px]" style={{ width: 34, height: 34, background: "var(--surface-2)", color: "var(--primary)", fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 600 }}>
          {job?.company.slice(0, 1) ?? "?"}
        </div>
        <div className="flex min-w-0 flex-col gap-[2px]">
          <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>{job?.title ?? "—"}</span>
          <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>{job?.company}</span>
        </div>
      </button>
      <div className="flex items-center gap-[14px]">
        {app.screening?.done ? (
          <span className="tabular inline-flex items-baseline gap-[3px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>
            <span style={{ fontSize: 20, fontWeight: 600 }}>{app.screening.score}</span>
            <span style={{ fontSize: 10, color: "var(--text-faint)" }}>/ 100</span>
          </span>
        ) : null}
        <StatusPill status={app.status} />
        {app.screening?.resultTxHash && <ExplorerLink txHash={app.screening.resultTxHash} />}
      </div>
    </li>
  );
}
