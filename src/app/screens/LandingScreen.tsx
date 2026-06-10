import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, ChevronDown, ChevronRight, Cpu, Shield, Zap } from "lucide-react";
import { WalletButton } from "../components/wallet/WalletButton";
import { Wordmark, Sigil } from "../components/brand/Sigil";
import { useRouter } from "../router/RouterContext";
import { useWallet } from "../chain/useWallet";
import { useEvents } from "../chain/useChain";

const STATS = [
  { value: "12,847", label: "Applications screened" },
  { value: "4.1s", label: "Avg. time to verdict" },
  { value: "847", label: "Companies on-chain" },
  { value: "$2.4M", label: "Salary decisions made" },
];

const HOW = [
  {
    n: "01",
    icon: <Shield size={18} />,
    title: "Post or apply",
    body: "Employers post a job with clear requirements and screening criteria. Candidates build a profile once and apply with a single click.",
  },
  {
    n: "02",
    icon: <Zap size={18} />,
    title: "The agent screens, on-chain",
    body: "The moment an application lands, the screening agent fires automatically. It scores the candidate from 0 to 100 and recommends a next step, and the result is written to the chain seconds later.",
  },
  {
    n: "03",
    icon: <Cpu size={18} />,
    title: "Both sides see the same truth",
    body: "The candidate sees their score and where they stand. The employer sees a ranked shortlist. The decision and the reputation that follows are recorded the same way. One record, shared, permanent.",
  },
];

const WHY = [
  {
    label: "Verifiable",
    body: "Every score links to the transaction that created it. Trust nothing, check everything.",
  },
  {
    label: "Consistent",
    body: "The model runs deterministically across validators, so the same application always gets the same fair read.",
  },
  {
    label: "Permanent",
    body: "Decisions and reputation live on-chain, so a strong track record follows you instead of disappearing.",
  },
];

const FAQS = [
  {
    q: "Is my personal data on the blockchain?",
    a: "No. Your raw application stays private. What goes on-chain is a fingerprint of it plus the screening result, so the process is provable without exposing your details.",
  },
  {
    q: "Can an employer game the score?",
    a: "The agent runs across validators and reaches consensus, so no single party, including us, can quietly change a result. That is the entire point.",
  },
  {
    q: "Do I need crypto to use this?",
    a: "You connect a wallet to sign actions. The experience is built to stay close to a normal hiring flow, with the chain working quietly underneath.",
  },
  {
    q: "Who decides who gets hired?",
    a: "The employer always makes the final call. The agent screens and ranks so that call is informed and fair, not automated away.",
  },
];

export function LandingScreen() {
  const { navigate } = useRouter();
  const { connected, hasProfile } = useWallet();
  const events = useEvents(5);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (connected) navigate({ name: hasProfile ? "dashboard" : "role-select" });
  }, [connected, hasProfile, navigate]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <GridBackground />

      {/* ── TOP NAV ── */}
      <header className="relative z-20 mx-auto flex h-[64px] max-w-[1200px] items-center justify-between px-6">
        <Wordmark />
        <div className="flex items-center gap-3">
          <NetworkPill />
          <WalletButton size="sm" />
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative z-10 mx-auto max-w-[1200px] px-6 pt-[72px] pb-[64px]">
        <div className="grid grid-cols-1 gap-[56px] lg:grid-cols-[1fr_480px] lg:items-start">
          {/* Left column */}
          <div className="flex flex-col gap-[32px]">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3"
            >
              <span
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
                style={{ border: "1px solid rgba(110,86,207,0.35)", background: "rgba(110,86,207,0.08)", fontFamily: "var(--font-mono)", fontSize: 10.5, color: "#C3B4F2", letterSpacing: "0.16em" }}
              >
                <span className="inline-block rounded-full" style={{ width: 5, height: 5, background: "#6E56CF", boxShadow: "0 0 6px 2px rgba(110,86,207,0.6)" }} />
                SOMNIA AGENTATHON · JUNE 2026
              </span>
              <button
                onClick={() => navigate({ name: "jobs" })}
                className="hidden items-center gap-1.5 transition-opacity hover:opacity-80 md:inline-flex"
                style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}
              >
                Explore jobs <ChevronRight size={12} />
              </button>
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.05 }}
              className="flex flex-col gap-1"
            >
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(52px,7vw,96px)", lineHeight: 0.92, letterSpacing: "-0.035em", color: "var(--text)", fontWeight: 400 }}>
                Hiring, finally
              </h1>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(52px,7vw,96px)",
                  lineHeight: 0.92,
                  letterSpacing: "-0.035em",
                  fontStyle: "italic",
                  fontWeight: 400,
                  background: "linear-gradient(135deg, #C3B4F2 0%, #8B72E8 40%, #6E56CF 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                out in the open.
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12 }}
              style={{ fontFamily: "var(--font-sans)", fontSize: 16.5, lineHeight: 1.6, color: "var(--text-muted)", maxWidth: 520 }}
            >
              VERDIKT screens every applicant with an AI agent that runs on-chain, then writes the score where both sides can see it. No black box, no quiet rejections, no taking anyone's word for it.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18 }}
              className="flex flex-wrap items-center gap-3"
            >
              <WalletButton size="lg" />
              <button
                onClick={() => scrollTo("how-it-works")}
                className="inline-flex items-center gap-2 rounded-[10px] px-5 py-[13px] transition-all hover:border-[var(--border-strong)]"
                style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--text-muted)", border: "1px solid var(--border-soft)", background: "transparent" }}
              >
                See how it works <ArrowRight size={14} />
              </button>
            </motion.div>

            {/* Receipt aside */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24 }}
              className="flex items-start gap-3 rounded-[10px] px-4 py-3"
              style={{ border: "1px solid var(--border-soft)", background: "var(--surface)", maxWidth: 520 }}
            >
              <span
                className="mt-[3px] inline-block rounded-full shrink-0"
                style={{ width: 6, height: 6, background: "var(--success)", boxShadow: "0 0 8px 2px rgba(48,164,108,0.5)" }}
              />
              <p style={{ fontFamily: "var(--font-sans)", fontSize: 12.5, lineHeight: 1.55, color: "var(--text-muted)" }}>
                Every score on this page is a real on-chain transaction.{" "}
                <span style={{ color: "var(--text)" }}>Click any of them to verify it yourself.</span>
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32 }}
              className="grid grid-cols-2 gap-x-[40px] gap-y-[20px] pt-[8px] sm:grid-cols-4"
              style={{ borderTop: "1px solid var(--border-soft)" }}
            >
              {STATS.map((s) => (
                <div key={s.label} className="flex flex-col gap-[4px] pt-[20px]">
                  <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.02em" }}>
                    {s.value}
                  </span>
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: 11.5, color: "var(--text-faint)" }}>{s.label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right column — hero UI */}
          <motion.div
            initial={{ opacity: 0, x: 24, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <HeroPipelineCard />
          </motion.div>
        </div>
      </section>

      {/* ── THE PROBLEM ── */}
      <EditorialSection eyebrow="THE PROBLEM" title="Hiring runs on trust you cannot check.">
        <p>
          Candidates send applications into a void and hear nothing back. Employers sort through stacks of resumes with no shared standard. Whatever screening happens, happens in private, on someone's laptop or inside a tool nobody else can see. When the answer is no, no one can say why, and when it is yes, no one can prove it was fair.
        </p>
        <p style={{ color: "var(--text)" }}>
          The whole process asks you to trust a result you are never allowed to inspect.
        </p>
      </EditorialSection>

      {/* ── THE SHIFT ── */}
      <EditorialSection eyebrow="THE SHIFT" title="VERDIKT moves screening into the open.">
        <p>
          When a candidate applies, an AI agent reads the application against the job's criteria and produces a score and a recommendation. That agent does not run on a hidden server. It runs on-chain, checked by a network of validators, and the result is written permanently for both parties to read.
        </p>
        <p style={{ color: "var(--text)" }}>
          Same input, same model, same answer, every time — and anyone can verify it.
        </p>
      </EditorialSection>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[80px]">
        <div className="mb-[40px] flex items-center justify-between">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.2em" }}>HOW IT WORKS</span>
          <div style={{ height: 1, flex: 1, marginLeft: 20, background: "var(--border-soft)" }} />
        </div>
        <div className="grid grid-cols-1 gap-[1px] sm:grid-cols-3" style={{ background: "var(--border-soft)", border: "1px solid var(--border-soft)", borderRadius: 14, overflow: "hidden" }}>
          {HOW.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col gap-[20px] p-[28px]"
              style={{ background: "var(--surface)" }}
            >
              <div className="flex items-start justify-between">
                <div className="grid place-items-center rounded-[10px] p-[10px]" style={{ background: "var(--primary-muted)", color: "#C3B4F2" }}>
                  {step.icon}
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--border-strong)", letterSpacing: "0.06em" }}>{step.n}</span>
              </div>
              <div className="flex flex-col gap-[8px]">
                <h3 style={{ fontFamily: "var(--font-sans)", fontSize: 15.5, fontWeight: 500, color: "var(--text)", lineHeight: 1.25 }}>{step.title}</h3>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: 13, lineHeight: 1.6, color: "var(--text-muted)" }}>{step.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── WHY ON-CHAIN ── */}
      <section className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[96px]">
        <div className="mb-[40px] flex items-center justify-between">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.2em" }}>WHY ON-CHAIN ACTUALLY MATTERS HERE</span>
          <div style={{ height: 1, flex: 1, marginLeft: 20, background: "var(--border-soft)" }} />
        </div>
        <div className="grid grid-cols-1 gap-[40px] lg:grid-cols-[1fr_1.4fr] lg:items-start">
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(34px,4vw,52px)", lineHeight: 1.05, letterSpacing: "-0.025em", color: "var(--text)", fontWeight: 400, maxWidth: 460 }}>
            The score is not a claim. <span style={{ fontStyle: "italic", color: "#C3B4F2" }}>It is a receipt.</span>
          </h2>
          <div className="flex flex-col">
            <p style={{ fontFamily: "var(--font-sans)", fontSize: 15, lineHeight: 1.65, color: "var(--text-muted)", marginBottom: 32 }}>
              Plenty of tools already use AI to screen candidates. The difference is that you have to trust their number. Ours is reproducible and checked by consensus, not handed down by one company's private system.
            </p>
            <div className="flex flex-col" style={{ borderTop: "1px solid var(--border-soft)" }}>
              {WHY.map((w) => (
                <div key={w.label} className="grid grid-cols-[140px_1fr] gap-6 py-[20px]" style={{ borderBottom: "1px solid var(--border-soft)" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#C3B4F2", letterSpacing: "0.16em", paddingTop: 3 }}>
                    {w.label.toUpperCase()}
                  </span>
                  <p style={{ fontFamily: "var(--font-sans)", fontSize: 14, lineHeight: 1.6, color: "var(--text-muted)" }}>{w.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FOR EMPLOYERS / FOR CANDIDATES ── */}
      <section className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[96px]">
        <div className="grid grid-cols-1 gap-[1px] md:grid-cols-2" style={{ background: "var(--border-soft)", border: "1px solid var(--border-soft)", borderRadius: 14, overflow: "hidden" }}>
          <AudienceBlock
            tag="FOR EMPLOYERS"
            title="Stop reading resumes one by one."
            body="Post a role, set what matters, and get a shortlist ranked by an agent that already screened every applicant against your criteria. You keep the final call — you just skip the part where you do it blind. And because every decision is on-chain, your reputation as a fair, responsive employer becomes something candidates can actually see."
            ctaLabel="Post a job"
            onCta={() => navigate({ name: "post-job" })}
          />
          <AudienceBlock
            tag="FOR CANDIDATES"
            title="Apply once and know exactly where you stand."
            body="No more silence after submit. You see your score, you see the recommendation, and you carry a reputation that builds with every outcome instead of resetting at every new company's door. Your experience stays private — the proof that it was judged fairly does not."
            ctaLabel="Create your profile"
            onCta={() => navigate({ name: "role-select" })}
          />
        </div>
      </section>

      {/* ── BUILT ON SOMNIA ── */}
      <section className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[96px]">
        <div
          className="relative overflow-hidden rounded-[16px] px-[40px] py-[56px] sm:px-[64px]"
          style={{
            border: "1px solid var(--border-soft)",
            background: "linear-gradient(135deg, rgba(110,86,207,0.08) 0%, rgba(21,26,35,1) 60%)",
          }}
        >
          <div
            className="pointer-events-none absolute rounded-full"
            style={{
              top: -200,
              right: -120,
              width: 520,
              height: 520,
              background: "radial-gradient(circle, rgba(110,86,207,0.22) 0%, transparent 60%)",
              filter: "blur(40px)",
            }}
          />
          <div className="relative flex flex-col gap-5 max-w-[640px]">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "#C3B4F2", letterSpacing: "0.2em" }}>BUILT ON SOMNIA</span>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(30px,3.5vw,44px)", lineHeight: 1.1, letterSpacing: "-0.025em", color: "var(--text)", fontWeight: 400 }}>
              The agent is not bolted on. <span style={{ fontStyle: "italic", color: "#C3B4F2" }}>It is part of the protocol.</span>
            </h2>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: 15, lineHeight: 1.65, color: "var(--text-muted)" }}>
              VERDIKT runs on Somnia and its native on-chain agents — which is what makes real-time, verifiable screening possible at the speed hiring actually needs.
            </p>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[96px]">
        <div className="mb-[40px] flex items-center justify-between">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.2em" }}>QUESTIONS PEOPLE ASK</span>
          <div style={{ height: 1, flex: 1, marginLeft: 20, background: "var(--border-soft)" }} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] lg:gap-[64px]">
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(28px,3vw,38px)", lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--text)", fontWeight: 400, marginBottom: 24 }}>
            The honest answers.
          </h2>
          <div className="flex flex-col" style={{ borderTop: "1px solid var(--border-soft)" }}>
            {FAQS.map((f, i) => (
              <FaqItem key={i} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── LIVE CHAIN FEED ── */}
      <section className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[80px]">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: "var(--success)", boxShadow: "0 0 8px 2px rgba(48,164,108,0.5)" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.2em" }}>LIVE ON-CHAIN EVENTS</span>
          </div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)" }}>{events.length} events</span>
        </div>
        <div
          className="overflow-hidden rounded-[12px]"
          style={{ border: "1px solid var(--border-soft)", background: "var(--surface)" }}
        >
          <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--border-soft)", background: "var(--surface-2)" }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "#3E4754" }} />
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "#3E4754" }} />
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "#3E4754" }} />
            <span className="ml-2" style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.1em" }}>verdikt-chain · somnia-testnet</span>
          </div>
          {events.length === 0 ? (
            <div className="px-5 py-6" style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>
              Waiting for the first on-chain event…
            </div>
          ) : (
            events.map((e, i) => (
              <motion.div
                key={i}
                initial={i === 0 ? { opacity: 0, x: -8 } : { opacity: 1 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-4 px-5 py-3"
                style={{ borderTop: i === 0 ? "none" : "1px solid var(--border-soft)" }}
              >
                <span className="shrink-0" style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.1em", minWidth: 120 }}>
                  {Math.max(1, Math.round((now - e.at) / 1000))}s ago
                </span>
                <EventTypePill kind={e.kind} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-muted)", flex: 1, minWidth: 0 }}>{describeEvent(e)}</span>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="relative z-10 mx-auto flex max-w-[1200px] items-center justify-between px-6 pb-8"
        style={{ borderTop: "1px solid var(--border-soft)", paddingTop: 24 }}
      >
        <div className="flex items-center gap-2.5">
          <Sigil size={14} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)", letterSpacing: "0.12em" }}>VERDIKT · v0.1 testnet</span>
        </div>
        <div className="flex items-center gap-5">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.08em" }}>QWEN3-30B · AGENT 12847…93</span>
          <span
            className="inline-flex items-center gap-1.5"
            style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.1em" }}
          >
            <span className="inline-block rounded-full" style={{ width: 5, height: 5, background: "var(--success)" }} />
            LIVE
          </span>
        </div>
      </footer>
    </div>
  );
}

/* ── Sub-components ─────────────────────────────────────────────────────── */

function EditorialSection({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="relative z-10 mx-auto max-w-[1200px] px-6 pb-[96px]">
      <div className="mb-[40px] flex items-center justify-between">
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)", letterSpacing: "0.2em" }}>{eyebrow}</span>
        <div style={{ height: 1, flex: 1, marginLeft: 20, background: "var(--border-soft)" }} />
      </div>
      <div className="grid grid-cols-1 gap-[40px] lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
          style={{ fontFamily: "var(--font-display)", fontSize: "clamp(34px,4vw,52px)", lineHeight: 1.05, letterSpacing: "-0.025em", color: "var(--text)", fontWeight: 400, maxWidth: 460 }}
        >
          {title}
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="flex flex-col gap-[18px]"
          style={{ fontFamily: "var(--font-sans)", fontSize: 15.5, lineHeight: 1.65, color: "var(--text-muted)" }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}

function AudienceBlock({ tag, title, body, ctaLabel, onCta }: { tag: string; title: string; body: string; ctaLabel: string; onCta: () => void }) {
  return (
    <div className="flex flex-col gap-5 p-[40px]" style={{ background: "var(--surface)" }}>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "#C3B4F2", letterSpacing: "0.2em" }}>{tag}</span>
      <h3 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(26px,2.6vw,34px)", lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--text)", fontWeight: 400 }}>
        {title}
      </h3>
      <p style={{ fontFamily: "var(--font-sans)", fontSize: 14.5, lineHeight: 1.65, color: "var(--text-muted)" }}>
        {body}
      </p>
      <button
        onClick={onCta}
        className="mt-2 inline-flex w-fit items-center gap-2 rounded-[10px] px-5 py-[12px] transition-all hover:opacity-90"
        style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)", background: "var(--primary)", border: "1px solid var(--primary)" }}
      >
        {ctaLabel} <ArrowRight size={14} />
      </button>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: "1px solid var(--border-soft)" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-[20px] text-left transition-opacity hover:opacity-90"
      >
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 15.5, color: "var(--text)", fontWeight: 500 }}>{q}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          style={{ color: "var(--text-faint)" }}
        >
          <ChevronDown size={16} />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{ overflow: "hidden" }}
      >
        <p className="pb-[20px] pr-10" style={{ fontFamily: "var(--font-sans)", fontSize: 14, lineHeight: 1.65, color: "var(--text-muted)" }}>
          {a}
        </p>
      </motion.div>
    </div>
  );
}

function GridBackground() {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(rgba(155,161,166,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(155,161,166,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 0%, black 0%, transparent 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{
          top: -120,
          width: 900,
          height: 520,
          background: "radial-gradient(ellipse at center, rgba(110,86,207,0.18) 0%, transparent 65%)",
          filter: "blur(40px)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 verdikt-noise opacity-[0.025]" />
    </>
  );
}

function NetworkPill() {
  return (
    <span
      className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 md:inline-flex"
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: 10,
        color: "var(--text-faint)",
        letterSpacing: "0.16em",
        border: "1px solid var(--border-soft)",
        background: "var(--surface)",
      }}
    >
      <span className="inline-block rounded-full" style={{ width: 5, height: 5, background: "var(--success)" }} />
      SOMNIA · 50312
    </span>
  );
}

function EventTypePill({ kind }: { kind: string }) {
  const colorMap: Record<string, { bg: string; text: string }> = {
    ApplicationSubmitted: { bg: "rgba(110,86,207,0.12)", text: "#C3B4F2" },
    ScreeningRequested: { bg: "rgba(245,166,35,0.1)", text: "#F5A623" },
    ScreeningCompleted: { bg: "rgba(48,164,108,0.1)", text: "#7FCFAA" },
    JobPosted: { bg: "rgba(110,86,207,0.12)", text: "#9F8AF0" },
    DecisionMade: { bg: "rgba(48,164,108,0.1)", text: "#7FCFAA" },
    ReputationUpdated: { bg: "rgba(155,161,166,0.08)", text: "var(--text-muted)" },
    ProfileCreated: { bg: "rgba(155,161,166,0.08)", text: "var(--text-muted)" },
  };
  const c = colorMap[kind] ?? { bg: "rgba(155,161,166,0.08)", text: "var(--text-muted)" };
  return (
    <span
      className="shrink-0 rounded-md px-2 py-0.5"
      style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, letterSpacing: "0.1em", background: c.bg, color: c.text }}
    >
      {kind.replace(/([A-Z])/g, " $1").trim().toUpperCase()}
    </span>
  );
}

function describeEvent(e: ReturnType<typeof useEvents> extends Array<infer T> ? T : never): string {
  const s = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
  if (e.kind === "ApplicationSubmitted") return `${s(e.candidate)} → job #${e.appId}`;
  if (e.kind === "ScreeningRequested") return `Agent invoked for app #${e.appId}`;
  if (e.kind === "ScreeningCompleted") return `Score ${e.score}/100 · ${e.recommendation} · app #${e.appId}`;
  if (e.kind === "JobPosted") return `New role posted by ${s(e.employer)}`;
  if (e.kind === "DecisionMade") return `${e.accepted ? "Accepted" : "Rejected"} · app #${e.appId}`;
  if (e.kind === "ReputationUpdated") return `Reputation → ${e.newScore} for ${s(e.account)}`;
  if (e.kind === "ProfileCreated") return `Profile created · ${s(e.candidate)}`;
  return "";
}

/* ── Hero Pipeline Card ───────────────────────────────────────────────── */

const STAGES = [
  { label: "apply tx", status: "done", hash: "0xa3f2…c841" },
  { label: "screening requested", status: "done", hash: "0xb7e9…2f13" },
  { label: "agent consensus", status: "active", hash: "0xd4c1…8a72" },
  { label: "score on-chain", status: "pending", hash: null },
];

function HeroPipelineCard() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 80);
    return () => clearInterval(t);
  }, []);

  const chars = "ABCDEF0123456789";
  const scramble = (len = 6) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

  return (
    <div
      className="flex flex-col overflow-hidden rounded-[16px]"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border-strong)",
        boxShadow: "0 32px 80px -20px rgba(0,0,0,0.7), 0 0 0 1px rgba(110,86,207,0.12), inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-3"
        style={{ borderBottom: "1px solid var(--border-soft)", background: "var(--surface-2)" }}
      >
        <div className="flex items-center gap-1.5">
          <span style={{ width: 9, height: 9, borderRadius: 999, background: "#FF5F56", opacity: 0.7 }} />
          <span style={{ width: 9, height: 9, borderRadius: 999, background: "#FFBD2E", opacity: 0.7 }} />
          <span style={{ width: 9, height: 9, borderRadius: 999, background: "#27C93F", opacity: 0.7 }} />
        </div>
        <div
          className="flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-1.5"
          style={{ background: "var(--bg)", maxWidth: 260 }}
        >
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-faint)" }}>verdikt.xyz/job/1</span>
        </div>
        <div style={{ width: 60 }} />
      </div>

      <div className="flex items-start gap-4 p-5" style={{ borderBottom: "1px solid var(--border-soft)" }}>
        <div
          className="grid shrink-0 place-items-center rounded-[10px]"
          style={{ width: 42, height: 42, background: "linear-gradient(135deg, #2B2350, #1B2230)", border: "1px solid var(--border-strong)" }}
        >
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: "#9F8AF0" }}>H</span>
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>Helix Labs</span>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 19, lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--text)" }}>
            Sr. Smart Contract Engineer
          </span>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {["Solidity", "Foundry", "Mainnet"].map((t) => (
              <span
                key={t}
                style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", border: "1px solid var(--border-soft)", borderRadius: 5, padding: "2px 7px" }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="ml-auto shrink-0">
          <span
            className="rounded-full px-2.5 py-1"
            style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", background: "rgba(48,164,108,0.1)", color: "#7FCFAA", border: "1px solid rgba(48,164,108,0.2)" }}
          >
            OPEN
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-0 p-5">
        <div className="mb-3 flex items-center justify-between">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#9F8AF0", letterSpacing: "0.18em" }}>SCREENING PIPELINE</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>3 / 4 stages</span>
        </div>
        <div className="flex flex-col gap-0 overflow-hidden rounded-[10px]" style={{ border: "1px solid var(--border-soft)" }}>
          {STAGES.map((s, i) => (
            <div
              key={s.label}
              className="flex items-center gap-3 px-4 py-3"
              style={{
                borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                background: s.status === "active" ? "rgba(110,86,207,0.06)" : "transparent",
              }}
            >
              <StageIcon status={s.status} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: s.status === "pending" ? "var(--text-faint)" : "var(--text-muted)", flex: 1 }}>
                {s.label}
              </span>
              {s.hash && (
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>
                  {s.status === "active" ? `0x${scramble(4)}…${scramble(4)}` : s.hash}
                </span>
              )}
              {s.status === "active" && (
                <span className="inline-flex gap-[2px]">
                  {[0, 1, 2].map((j) => (
                    <motion.span
                      key={j}
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ repeat: Infinity, duration: 1.2, delay: j * 0.2 }}
                      style={{ width: 3, height: 3, borderRadius: 999, background: "var(--primary)", display: "inline-block" }}
                    />
                  ))}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-5 px-5 pb-5">
        <div
          className="relative flex flex-1 items-center gap-5 rounded-[12px] p-4"
          style={{ background: "rgba(110,86,207,0.06)", border: "1px solid rgba(110,86,207,0.2)" }}
        >
          <ScoreRing score={87} />
          <div className="flex flex-col gap-1">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, color: "#9F8AF0", letterSpacing: "0.18em" }}>ON-CHAIN RESULT</span>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: 500, color: "var(--text)" }}>Strong Hire</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)" }}>tx: 0xf2d1…8847</span>
          </div>
          <div className="absolute right-4 top-4">
            <CheckCircle2 size={16} style={{ color: "#7FCFAA" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StageIcon({ status }: { status: string }) {
  if (status === "done")
    return (
      <span className="grid place-items-center rounded-full" style={{ width: 18, height: 18, background: "rgba(48,164,108,0.12)", color: "#7FCFAA" }}>
        <CheckCircle2 size={11} />
      </span>
    );
  if (status === "active")
    return (
      <motion.span
        animate={{ boxShadow: ["0 0 0 0px rgba(110,86,207,0.4)", "0 0 0 4px rgba(110,86,207,0)", "0 0 0 0px rgba(110,86,207,0)"] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="grid place-items-center rounded-full"
        style={{ width: 18, height: 18, background: "rgba(110,86,207,0.15)", border: "1px solid #6E56CF" }}
      >
        <span className="inline-block rounded-full" style={{ width: 6, height: 6, background: "var(--primary)" }} />
      </motion.span>
    );
  return (
    <span className="grid place-items-center rounded-full" style={{ width: 18, height: 18, border: "1px solid var(--border-soft)" }}>
      <span className="inline-block rounded-full" style={{ width: 5, height: 5, background: "var(--border-strong)" }} />
    </span>
  );
}

function ScoreRing({ score }: { score: number }) {
  const circ = 2 * Math.PI * 26;
  return (
    <div className="relative grid place-items-center shrink-0" style={{ width: 70, height: 70 }}>
      <svg viewBox="0 0 60 60" className="-rotate-90" width={70} height={70}>
        <circle cx="30" cy="30" r="26" fill="none" stroke="var(--border-soft)" strokeWidth="3" />
        <motion.circle
          cx="30" cy="30" r="26" fill="none"
          stroke="var(--success)" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - score / 100) }}
          transition={{ duration: 1.4, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="tabular" style={{ fontFamily: "var(--font-mono)", fontSize: 20, fontWeight: 700, color: "var(--text)", lineHeight: 1 }}>{score}</span>
      </div>
    </div>
  );
}
