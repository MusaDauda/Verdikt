import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Coins, MapPin, FileText, Users, Check, X as XIcon } from "lucide-react";
import { useRouter } from "../router/RouterContext";
import { useApplicationFor, useApplicationsByJob, useJob, useProfile } from "../chain/useChain";
import { useWallet } from "../chain/useWallet";
import { chain } from "../chain"; // mock or live via barrel
import { StatusPill } from "../components/common/StatusPill";
import { ScreeningResultBadge } from "../components/common/ScreeningResultBadge";
import { ApplyButton } from "../components/jobs/ApplyButton";
import { AddressMono } from "../components/common/AddressMono";
import { ExplorerLink } from "../components/common/ExplorerLink";
import { EmptyState } from "../components/common/EmptyState";
import { Button } from "../components/common/Button";
import { Sigil } from "../components/brand/Sigil";
import { useTx } from "../chain/useTx";
import { TxToast } from "../components/common/TxToast";

export function JobDetailScreen({ id }: { id: number }) {
  const job = useJob(id);
  const { navigate, back } = useRouter();
  const { address, role } = useWallet();
  const existing = useApplicationFor(id, address);
  const applicants = useApplicationsByJob(id);
  const { state, run, reset } = useTx();

  if (!job) {
    return (
      <div className="pt-[60px]">
        <EmptyState title="Job not found" body="This job may have been removed." action={<Button onClick={() => navigate({ name: "jobs" })}>Back to job board</Button>} />
      </div>
    );
  }

  const isOwner = role === "employer" && address === job.employer;

  const decide = (appId: number, accept: boolean) =>
    run({
      label: accept ? "acceptCandidate" : "rejectCandidate",
      action: async () => chain.recordDecision(appId, accept),
    });

  return (
    <div className="pt-[24px]">
      <button onClick={back} className="inline-flex items-center gap-[6px]" style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-muted)", letterSpacing: "0.06em" }}>
        <ArrowLeft size={12} /> BACK
      </button>

      <div className="mt-[18px] grid grid-cols-1 gap-[28px] lg:grid-cols-[1.4fr_1fr]">
        {/* Left — job content */}
        <div className="flex flex-col gap-[24px]">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex flex-col gap-[20px] rounded-[16px] p-[28px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <div className="flex items-center justify-between gap-[12px]">
              <div className="flex items-center gap-[12px]">
                <div className="grid place-items-center rounded-[10px]" style={{ width: 44, height: 44, background: "var(--surface-2)", color: "var(--primary)", fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 600 }}>
                  {job.company.slice(0, 1)}
                </div>
                <div className="flex flex-col gap-[2px]">
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)" }}>{job.company}</span>
                  <AddressMono address={job.employer} />
                </div>
              </div>
              <StatusPill status={job.status} size="md" />
            </div>

            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px,4vw,48px)", lineHeight: 1.05, letterSpacing: "-0.025em", color: "var(--text)" }}>
              {job.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[8px]" style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)" }}>
              <span className="inline-flex items-center gap-[6px]"><MapPin size={12} /> {job.location}</span>
              <span className="inline-flex items-center gap-[6px]"><Coins size={12} /> {job.tokenBudget.toLocaleString()} STT budget</span>
              <span className="inline-flex items-center gap-[6px]"><FileText size={12} /> Job #{job.id}</span>
              <ExplorerLink txHash={job.txHash} label="posting tx" />
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2">
            <Section title="Requirements" body={job.requirements} />
            <Section title="Screening criteria" body={job.screeningCriteria} accent />
          </div>

          {/* Applicants (employer view) */}
          {isOwner && (
            <div className="flex flex-col gap-[14px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[10px]">
                  <Users size={14} style={{ color: "var(--primary)" }} />
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text)" }}>Ranked applicants</span>
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>{applicants.length} on-chain</span>
              </div>
              {applicants.length === 0 ? (
                <EmptyState title="No applicants yet" body="The instant a candidate applies, their screening lands here ranked by score." />
              ) : (
                <ol className="flex flex-col gap-[10px]">
                  {[...applicants].sort((a, b) => (b.screening?.score ?? -1) - (a.screening?.score ?? -1)).map((a) => (
                    <ApplicantRow key={a.id} appId={a.id} job={job} app={a} onAccept={() => decide(a.id, true)} onReject={() => decide(a.id, false)} />
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>

        {/* Right — apply + screening result */}
        <aside className="flex flex-col gap-[18px]">
          <div className="relative overflow-hidden rounded-[16px] p-[22px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <Sigil size={120} className="pointer-events-none absolute -bottom-[28px] -right-[28px] opacity-[0.05]" />

            {role !== "employer" && (
              <div className="flex flex-col gap-[18px]">
                <div className="flex items-center justify-between">
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>APPLY</span>
                  {existing && <StatusPill status={existing.status} />}
                </div>

                {existing?.screening?.done ? (
                  <div className="flex flex-col items-center gap-[14px] py-[10px]">
                    <ScreeningResultBadge score={existing.screening.score} recommendation={existing.screening.recommendation} size="lg" animated />
                    <div className="flex flex-col items-center gap-[2px]">
                      <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)" }}>Your verifiable score</span>
                      {existing.screening.resultTxHash && <ExplorerLink txHash={existing.screening.resultTxHash} label="result on-chain" />}
                    </div>
                  </div>
                ) : (
                  <ApplyButton jobId={job.id} existing={existing} />
                )}
              </div>
            )}

            {role === "employer" && !isOwner && (
              <div className="flex flex-col gap-[10px]">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>EMPLOYER VIEW</span>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)" }}>You're connected as an employer but don't own this listing.</p>
              </div>
            )}

            {isOwner && (
              <div className="flex flex-col gap-[12px]">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>OWNER CONTROLS</span>
                <Button variant="outline" onClick={async () => { try { await chain.closeJob(job.id); } catch {} }} disabled={job.status === "Closed"}>
                  {job.status === "Closed" ? "Closed" : "Close this job"}
                </Button>
              </div>
            )}
          </div>

          <SidebarStat label="Applicants" value={applicants.length} />
          <SidebarStat label="Screened" value={applicants.filter((a) => a.status === "Screened" || a.status === "Accepted" || a.status === "Rejected").length} />
          <SidebarStat label="Accepted" value={applicants.filter((a) => a.status === "Accepted").length} />
        </aside>
      </div>

      <TxToast state={state} onDismiss={reset} />
    </div>
  );
}

function Section({ title, body, accent }: { title: string; body: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-[10px] rounded-[14px] p-[20px]" style={{ background: accent ? "rgba(110,86,207,0.06)" : "var(--surface)", border: `1px solid ${accent ? "rgba(110,86,207,0.28)" : "var(--border-soft)"}` }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: accent ? "#C3B4F2" : "var(--text-faint)", letterSpacing: "0.18em" }}>{title.toUpperCase()}</span>
      <p style={{ fontFamily: "var(--font-sans)", fontSize: 14, lineHeight: 1.55, color: "var(--text)" }}>{body}</p>
    </div>
  );
}

function SidebarStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-end justify-between rounded-[12px] px-[18px] py-[14px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>{label.toUpperCase()}</span>
      <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 500, color: "var(--text)" }}>{value}</span>
    </div>
  );
}

function ApplicantRow({ app, onAccept, onReject }: {
  appId: number;
  job: ReturnType<typeof useJob>;
  app: ReturnType<typeof useApplicationsByJob>[number];
  onAccept: () => void;
  onReject: () => void;
}) {
  const profile = useProfile(app.candidate);
  const score = app.screening?.score;
  const decided = app.status === "Accepted" || app.status === "Rejected";

  return (
    <li className="flex flex-wrap items-center gap-[14px] rounded-[12px] px-[16px] py-[12px]" style={{ background: "var(--surface-2)", border: "1px solid var(--border-soft)" }}>
      <div className="flex min-w-0 flex-1 items-center gap-[12px]">
        <div className="grid place-items-center rounded-full" style={{ width: 30, height: 30, background: "linear-gradient(135deg, #9F8AF0, #5842B0)", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)" }}>
          {(profile?.handle ?? "?").slice(0, 1).toUpperCase()}
        </div>
        <div className="flex min-w-0 flex-col gap-[2px]">
          <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>{profile?.handle ?? "Anonymous"}</span>
          <AddressMono address={app.candidate} />
        </div>
      </div>

      {typeof score === "number" ? (
        <div className="flex items-center gap-[10px]">
          <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 22, color: "var(--text)", fontWeight: 600 }}>{score}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.12em" }}>/ 100</span>
        </div>
      ) : (
        <StatusPill status={app.status} />
      )}

      <div className="flex items-center gap-[8px]">
        {!decided && app.status === "Screened" ? (
          <>
            <Button size="sm" variant="outline" iconLeft={<XIcon size={12} />} onClick={onReject}>Reject</Button>
            <Button size="sm" iconLeft={<Check size={12} />} onClick={onAccept}>Accept</Button>
          </>
        ) : (
          <StatusPill status={app.status} />
        )}
      </div>
    </li>
  );
}
