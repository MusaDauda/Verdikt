import { useState } from "react";
import { ArrowLeft, Coins } from "lucide-react";
import { useWallet } from "../chain/useWallet";
import { useProfile } from "../chain/useChain";
import { useTx } from "../chain/useTx";
import { useRouter } from "../router/RouterContext";
import { chain, ADDRESSES_READY } from "../chain"; // mock or live via barrel
import { Button } from "../components/common/Button";
import { TxToast } from "../components/common/TxToast";
import { EmptyState } from "../components/common/EmptyState";

export function PostJobScreen() {
  const { address, role } = useWallet();
  const profile = useProfile(address);
  const { navigate, back } = useRouter();
  const { state, run, reset } = useTx();

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("Remote");
  const [requirements, setRequirements] = useState("");
  const [budget, setBudget] = useState<number>(10000);
  const [criteria, setCriteria] = useState("");

  if (!address || role !== "employer") {
    return (
      <div className="pt-[60px]">
        <EmptyState 
          title="Only employers can post jobs" 
          body="1. Use the wallet button → 'Connect real wallet (injected)' for on-chain mode. 2. Go to role-select and pick 'employer' (it will try to create your on-chain profile). Use the colored DEMO buttons for instant mock mode." 
          action={<Button onClick={() => navigate({ name: "role-select" })}>Go to role select / wallet</Button>} 
        />
      </div>
    );
  }

  const valid = title.trim() && requirements.trim() && criteria.trim() && budget > 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || !address) return;
    let jobId = -1;
    await run({
      label: "postJob",
      action: async () => {
        const job = await chain.postJob({
          employer: address,
          employerName: profile?.handle || "Anonymous Employer",
          title: title.trim(),
          company: profile?.skills || profile?.handle || "Unknown Company",
          location,
          requirements: requirements.trim(),
          tokenBudget: budget,
          screeningCriteria: criteria.trim(),
        });
        jobId = job.id;
        return job.txHash;
      },
    });
    setTimeout(() => jobId > 0 && navigate({ name: "job", id: jobId }), 700);
  }

  return (
    <div className="pt-[24px]">
      <button onClick={back} className="inline-flex items-center gap-[6px]" style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-muted)", letterSpacing: "0.06em" }}>
        <ArrowLeft size={12} /> BACK
      </button>

      {!ADDRESSES_READY && (
        <div className="mb-4 rounded-[12px] border p-4" style={{ background: "rgba(245, 166, 35, 0.08)", borderColor: "rgba(245, 166, 35, 0.3)", color: "#F5A623", fontFamily: "var(--font-sans)", fontSize: 13 }}>
          <strong>Real on-chain mode is not ready yet.</strong> The contract addresses in <code>src/app/chain/config.ts</code> are still placeholders.<br />
          Run the deploy script and paste the addresses, <strong>or</strong> use one of the colored <strong>DEMO</strong> wallet buttons in the header (they switch to instant mock mode with no blockchain calls).
        </div>
      )}

      <div className="mt-[18px] grid grid-cols-1 gap-[28px] lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={onSubmit} className="flex flex-col gap-[24px]">
          <div className="flex flex-col gap-[10px]">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>POST A JOB</span>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,5vw,52px)", lineHeight: 1, letterSpacing: "-0.025em", color: "var(--text)" }}>
              Open a new role
            </h1>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: 14.5, color: "var(--text-muted)", maxWidth: 540, lineHeight: 1.55 }}>
              Your requirements + screening criteria become the agent's prompt. Be specific — the screener weighs them deterministically.
            </p>
          </div>

          <div className="flex flex-col gap-[16px] rounded-[16px] p-[24px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <Field label="Job title" hint="Shown at the top of the listing.">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Senior Smart Contract Engineer" className="w-full rounded-[10px] px-[12px] py-[11px] outline-none transition-colors focus:border-[var(--primary)]" style={{ background: "var(--surface-2)", border: "1px solid var(--border-soft)", fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)" }} />
            </Field>
            <Field label="Location">
              <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Remote · Global" className="w-full rounded-[10px] px-[12px] py-[11px] outline-none focus:border-[var(--primary)]" style={{ background: "var(--surface-2)", border: "1px solid var(--border-soft)", fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)" }} />
            </Field>
            <Field label="Token budget" hint="Funded in STT. Visible on the job card.">
              <div className="flex items-center gap-[10px] rounded-[10px] px-[12px] py-[10px]" style={{ background: "var(--surface-2)", border: "1px solid var(--border-soft)" }}>
                <Coins size={14} style={{ color: "var(--primary)" }} />
                <input type="number" value={budget} onChange={(e) => setBudget(parseInt(e.target.value || "0", 10))} className="flex-1 bg-transparent outline-none" style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--text)" }} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-faint)", letterSpacing: "0.12em" }}>STT</span>
              </div>
            </Field>
            <Field label="Requirements" hint="What the candidate must have done before.">
              <textarea rows={4} value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="5+ years in Solidity. Has shipped a token, AMM, or lending market on mainnet…" className="w-full resize-none rounded-[10px] px-[12px] py-[11px] outline-none focus:border-[var(--primary)]" style={{ background: "var(--surface-2)", border: "1px solid var(--border-soft)", fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)", lineHeight: 1.5 }} />
            </Field>
            <Field label="Screening criteria" hint="What the on-chain agent should weigh.">
              <textarea rows={4} value={criteria} onChange={(e) => setCriteria(e.target.value)} placeholder="Prioritize: shipped contracts, gas reasoning, invariants. Penalize: tutorial-only experience." className="w-full resize-none rounded-[10px] px-[12px] py-[11px] outline-none focus:border-[var(--primary)]" style={{ background: "var(--surface-2)", border: "1px solid var(--border-soft)", fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)", lineHeight: 1.5 }} />
            </Field>
          </div>

          <div className="flex items-center justify-between">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>Submitting writes one tx to <span style={{ color: "var(--text-muted)" }}>JobRegistry.postJob</span></span>
            <Button type="submit" disabled={!valid} loading={state.phase === "pending"} size="lg">Post job on-chain</Button>
          </div>
        </form>

        <aside className="flex flex-col gap-[14px]">
          <div className="rounded-[14px] p-[20px]" style={{ background: "var(--surface)", border: "1px solid var(--border-soft)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.18em" }}>PREVIEW</span>
            <h3 className="mt-[8px]" style={{ fontFamily: "var(--font-display)", fontSize: 22, lineHeight: 1.1, letterSpacing: "-0.015em", color: "var(--text)" }}>{title || "Untitled role"}</h3>
            <p className="mt-[6px]" style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)" }}>{location}</p>
            <p className="mt-[12px]" style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)", whiteSpace: "pre-line" }}>{requirements || "Your requirements will appear here."}</p>
            <div className="mt-[14px] flex items-center justify-between" style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)" }}>
              <span style={{ color: "var(--text-faint)", letterSpacing: "0.12em" }}>BUDGET</span>
              <span>{budget.toLocaleString()} STT</span>
            </div>
          </div>
        </aside>
      </div>

      <TxToast state={state} onDismiss={reset} />
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.16em" }}>{label.toUpperCase()}</span>
      {children}
      {hint && <span style={{ fontFamily: "var(--font-sans)", fontSize: 11.5, color: "var(--text-faint)" }}>{hint}</span>}
    </label>
  );
}
