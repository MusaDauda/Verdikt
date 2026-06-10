import { motion, AnimatePresence } from "motion/react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { chain, getChainMode } from "../../chain"; // mock or live via barrel
import { useTx } from "../../chain/useTx";
import { useWallet } from "../../chain/useWallet";
import type { Application } from "../../chain/types";
import { ExplorerLink } from "../common/ExplorerLink";
import { Button } from "../common/Button";
import { TxToast } from "../common/TxToast";

interface Props {
  jobId: number;
  existing?: Application;
  disabled?: boolean;
}

type Stage = { key: string; label: string; substate: "idle" | "active" | "done" };

export function ApplyButton({ jobId, existing, disabled }: Props) {
  const { address } = useWallet();
  const { state, run, reset } = useTx();
  const [stages, setStages] = useState<Stage[]>([
    { key: "submit", label: "Submit application", substate: "idle" },
    { key: "request", label: "Agent requests screening", substate: "idle" },
    { key: "consensus", label: "Validators reach consensus", substate: "idle" },
    { key: "result", label: "Score written on-chain", substate: "idle" },
  ]);
  const [submittedAppId, setSubmittedAppId] = useState<number | null>(null);

  function bump(key: string, substate: Stage["substate"]) {
    setStages((prev) => prev.map((s) => (s.key === key ? { ...s, substate } : s)));
  }

  async function onApply() {
    if (!address) return;
    setStages((prev) => prev.map((s, i) => ({ ...s, substate: i === 0 ? "active" : "idle" })));
    setSubmittedAppId(null);

    const isLive = getChainMode() === "live";

    const app = await run({
      label: "applyToJob",
      latency: isLive ? 1200 : 900,
      action: async () => {
        const a = await chain.applyToJob(jobId, address);
        return a.txHash;
      },
    });
    // Note: run returns the txHash; the actual app object was returned by the inner call but we didn't capture it above.
    // To get the appId for polling we re-fetch the hasApplied / list for this candidate+job (cheap).
    bump("submit", "done");
    bump("request", "active");

    let appIdForPoll: number | null = null;
    try {
      const existingAfter = await (chain as any).hasApplied?.(jobId, address);
      if (existingAfter?.id) appIdForPoll = existingAfter.id;
    } catch {}
    if (appIdForPoll) setSubmittedAppId(appIdForPoll);

    if (isLive && appIdForPoll) {
      // Live: poll THIS specific app's screening until done, advance UI stages, and force list refresh so parent sees the score.
      let attempts = 0;
      const iv = setInterval(async () => {
        attempts++;
        try {
          const s = await (chain as any).getScreening?.(appIdForPoll);
          if (s?.done) {
            // force the apps lists to re-fetch so useApplicationFor / lists pick up the screening + status
            try {
              await (chain as any).listApplicationsByJob?.(jobId);
              await (chain as any).listApplicationsByCandidate?.(address);
              (chain as any).notifyDataChange?.();
            } catch {}
            bump("request", "done");
            bump("consensus", "done");
            bump("result", "done");
            clearInterval(iv);
          } else {
            if (attempts === 1) { bump("request", "done"); bump("consensus", "active"); }
            if (attempts >= 8) {
              bump("consensus", "done");
              bump("result", "active");
            }
          }
        } catch {}
        if (attempts > 20) clearInterval(iv);
      }, 2500);
      setTimeout(() => clearInterval(iv), 120000);
    } else if (!isLive) {
      // Original mock timing (kept for perfect demo fidelity)
      setTimeout(() => {
        bump("request", "done");
        bump("consensus", "active");
      }, 1400);
      setTimeout(() => {
        bump("consensus", "done");
        bump("result", "active");
      }, 3000);
      setTimeout(() => bump("result", "done"), 4400);
    } else {
      // live but couldn't get appId — just advance on a timer and let user refresh/navigate
      setTimeout(() => { bump("request", "done"); bump("consensus", "active"); }, 2000);
      setTimeout(() => { bump("consensus", "done"); bump("result", "done"); }, 8000);
    }
  }

  if (existing) {
    return (
      <div className="flex flex-col gap-[14px]">
        <div className="flex items-center gap-[10px] rounded-[12px] px-[14px] py-[12px]" style={{ background: "rgba(48,164,108,0.08)", border: "1px solid rgba(48,164,108,0.32)" }}>
          <Check size={14} style={{ color: "var(--success)" }} />
          <span style={{ fontFamily: "var(--font-sans)", fontSize: 13.5, color: "var(--text)" }}>You've applied to this role</span>
          <span className="ml-auto"><ExplorerLink txHash={existing.txHash} /></span>
        </div>
      </div>
    );
  }

  const inFlight = state.phase === "pending" || stages.some((s) => s.substate === "active");

  return (
    <div className="flex flex-col gap-[16px]">
      <Button onClick={onApply} loading={inFlight} disabled={disabled || !address} size="lg" full iconLeft={!inFlight ? <Sparkles size={15} /> : undefined}>
        {inFlight ? stageLabel(stages) : "Apply · fire on-chain agent"}
      </Button>

      <AnimatePresence>
        {(inFlight || stages.some((s) => s.substate === "done")) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden rounded-[12px]"
            style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}
          >
            <div className="flex items-center justify-between px-[14px] py-[10px]" style={{ borderBottom: "1px solid var(--border-soft)" }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>SCREENING PIPELINE</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>QWEN3-30B · ~0.24 STT</span>
            </div>
            <ol className="flex flex-col">
              {stages.map((s, i) => (
                <li key={s.key} className="flex items-center gap-[14px] px-[14px] py-[12px]" style={{ borderTop: i === 0 ? "none" : "1px solid var(--border-soft)" }}>
                  <span className="grid place-items-center" style={{ width: 22, height: 22 }}>
                    {s.substate === "done" ? (
                      <span className="grid place-items-center rounded-full" style={{ width: 18, height: 18, background: "rgba(48,164,108,0.18)" }}>
                        <Check size={11} style={{ color: "var(--success)" }} />
                      </span>
                    ) : s.substate === "active" ? (
                      <Loader2 size={14} className="animate-spin" style={{ color: "var(--primary)" }} />
                    ) : (
                      <span className="rounded-full" style={{ width: 8, height: 8, background: "var(--border-strong)" }} />
                    )}
                  </span>
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: s.substate === "idle" ? "var(--text-faint)" : "var(--text)" }}>{s.label}</span>
                  <span className="ml-auto" style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.06em" }}>
                    {s.substate === "done" ? "DONE" : s.substate === "active" ? "RUNNING" : "WAITING"}
                  </span>
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>

      <TxToast state={state} onDismiss={reset} />
    </div>
  );
}

function stageLabel(stages: Stage[]) {
  const active = stages.find((s) => s.substate === "active");
  return active ? active.label + "…" : "Working…";
}
