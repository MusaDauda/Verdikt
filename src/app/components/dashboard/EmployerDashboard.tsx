import { useEffect, useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { useEvents, useJobsByEmployer, useProfile } from "../../chain/useChain";
import { useWallet } from "../../chain/useWallet";
import { useRouter } from "../../router/RouterContext";
import { chain } from "../../chain"; // mock or live via barrel
import { StatusPill } from "../common/StatusPill";
import { ReputationMeter } from "../common/ReputationMeter";
import { AddressMono } from "../common/AddressMono";
import { EmptyState } from "../common/EmptyState";
import { Button } from "../common/Button";
import { ActivityFeedItem } from "./ActivityFeedItem";

export function EmployerDashboard() {
  const { address } = useWallet();
  const profile = useProfile(address);
  const jobs = useJobsByEmployer(address);
  const events = useEvents(8);
  const { navigate } = useRouter();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const totalApplicants = jobs.reduce((acc, j) => acc + chain.listApplicationsByJob(j.id).length, 0);
  const pendingReviews = jobs.flatMap((j) =>
    chain.listApplicationsByJob(j.id).filter((a) => a.status === "Screened").map((a) => ({ job: j, app: a })),
  ).sort((a, b) => (b.app.screening?.score ?? 0) - (a.app.screening?.score ?? 0));

  return (
    <div className="pt-[36px]">
      <div className="grid grid-cols-1 gap-[20px] lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-[18px]">
          <div className="flex flex-col gap-[20px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-end justify-between gap-[18px]">
              <div className="flex flex-col gap-[6px]">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>EMPLOYER DASHBOARD</span>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: 38, lineHeight: 1, letterSpacing: "-0.02em", color: "var(--text)" }}>
                  {profile?.handle ?? "Welcome back"}
                </h1>
                <AddressMono address={address!} />
              </div>
              <ReputationMeter score={profile?.reputation ?? 0} size="lg" />
            </div>
            <div className="grid grid-cols-3 gap-[10px]">
              <Stat label="Live jobs" value={jobs.filter((j) => j.status === "Open").length} />
              <Stat label="Applicants" value={totalApplicants} />
              <Stat label="Pending reviews" value={pendingReviews.length} accent />
            </div>
          </div>

          {/* Pending reviews */}
          <div className="flex flex-col gap-[12px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text)" }}>Pending reviews · ranked by AI</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>{pendingReviews.length}</span>
            </div>
            {pendingReviews.length === 0 ? (
              <EmptyState title="No pending reviews" body="The next time the agent finishes screening an applicant, they'll appear here ranked by score." />
            ) : (
              <ul className="flex flex-col">
                {pendingReviews.slice(0, 6).map(({ job, app }) => {
                  const candidate = chain.getProfile(app.candidate);
                  return (
                    <li key={app.id} className="flex flex-wrap items-center justify-between gap-[14px] py-[12px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
                      <button onClick={() => navigate({ name: "job", id: job.id })} className="flex min-w-0 flex-1 items-center gap-[12px] text-left">
                        <div className="grid place-items-center rounded-full" style={{ width: 30, height: 30, background: "linear-gradient(135deg, #9F8AF0, #5842B0)", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)" }}>
                          {(candidate?.handle ?? "?").slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex min-w-0 flex-col gap-[2px]">
                          <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>{candidate?.handle ?? "Anonymous"} · {job.title}</span>
                          <AddressMono address={app.candidate} />
                        </div>
                      </button>
                      <div className="flex items-center gap-[10px]">
                        <span className="tabular inline-flex items-baseline gap-[3px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>
                          <span style={{ fontSize: 22, fontWeight: 600 }}>{app.screening?.score ?? 0}</span>
                          <span style={{ fontSize: 10, color: "var(--text-faint)" }}>/ 100</span>
                        </span>
                        <StatusPill status="Screened" />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Posted jobs */}
          <div className="flex flex-col gap-[12px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-center justify-between">
              <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text)" }}>Your jobs</span>
              <Button size="sm" iconLeft={<Plus size={12} />} onClick={() => navigate({ name: "post-job" })}>Post a job</Button>
            </div>
            {jobs.length === 0 ? (
              <EmptyState title="You haven't posted any jobs yet" body="Post your first role to start receiving on-chain screened applicants." action={<Button onClick={() => navigate({ name: "post-job" })}>Post a job</Button>} />
            ) : (
              <ul className="flex flex-col">
                {jobs.map((j) => (
                  <li key={j.id} className="flex items-center justify-between gap-[14px] py-[14px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
                    <button onClick={() => navigate({ name: "job", id: j.id })} className="flex min-w-0 flex-1 flex-col gap-[2px] text-left">
                      <span style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)" }}>{j.title}</span>
                      <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>{chain.listApplicationsByJob(j.id).length} applicants · {j.tokenBudget.toLocaleString()} STT</span>
                    </button>
                    <StatusPill status={j.status} />
                    <ArrowRight size={13} color="var(--text-faint)" />
                  </li>
                ))}
              </ul>
            )}
          </div>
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

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-[6px] rounded-[12px] p-[14px]" style={{ background: accent ? "rgba(110,86,207,0.08)" : "var(--surface-2)", border: `1px solid ${accent ? "rgba(110,86,207,0.32)" : "var(--border-soft)"}` }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: accent ? "#C3B4F2" : "var(--text-faint)", letterSpacing: "0.16em" }}>{label.toUpperCase()}</span>
      <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 26, fontWeight: 500, color: "var(--text)", lineHeight: 1 }}>{value}</span>
    </div>
  );
}
