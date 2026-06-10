import { useState } from "react";
import { motion } from "motion/react";
import { useWallet } from "../chain/useWallet";
import { useRouter } from "../router/RouterContext";
import { useProfile } from "../chain/useChain";
import { chain } from "../chain"; // mock or live via barrel
import { RoleCard } from "../components/role/RoleCard";
import type { Role } from "../chain/types";
import { Sigil } from "../components/brand/Sigil";
import { AddressMono } from "../components/common/AddressMono";

export function RoleSelectScreen() {
  const { address, setRole, setHasProfile } = useWallet();
  const profile = useProfile(address);
  const { navigate } = useRouter();
  const [selected, setSelected] = useState<Role | null>(profile?.role ?? null);

  // Removed early null return to prevent blanking the page if address timing is off.
  // If no address, we still render the cards (user can still "choose" and it will proceed with demo).
  // The header will gracefully handle missing address.

  const choose = (r: Role) => {
    setSelected(r);
    setTimeout(async () => {
      try {
        await chain.upsertProfile({
          wallet: address || ("0x" + "0".repeat(40) as any),
          handle: profile?.handle ?? (address ? `${address.slice(0, 6)}…` : "guest"),
          role: r,
          skills: profile?.skills ?? "",
          experienceHash: profile?.experienceHash ?? "0x" + "0".repeat(64),
          reputation: profile?.reputation ?? 0,
        });
      } catch (e) {
        // In live without signer or other errors, don't block navigation for demo/mock
        console.warn("upsertProfile failed (demo mode ok):", e);
      }
      setRole(r);
      setHasProfile(true);
      navigate({ name: "dashboard" });
    }, 280);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden" style={{ background: "var(--bg)" }}>
      <div className="pointer-events-none absolute inset-0 verdikt-grid-bg" style={{ maskImage: "radial-gradient(ellipse at 50% 0%, black 30%, transparent 70%)" }} />
      <div className="pointer-events-none absolute -top-[180px] left-1/2 h-[420px] w-[700px] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(110,86,207,0.18) 0%, transparent 65%)" }} />

      <header className="relative z-10 mx-auto flex h-[64px] max-w-[1080px] items-center justify-between px-[24px]">
        <div className="flex items-center gap-[10px]">
          <Sigil size={20} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text)", letterSpacing: "0.16em" }}>VERDIKT</span>
        </div>
        <div className="flex items-center gap-[10px] rounded-full px-[12px] py-[6px]" style={{ border: "1px solid var(--border-strong)", background: "var(--surface)" }}>
          <span style={{ width: 6, height: 6, borderRadius: 999, background: "var(--success)" }} />
          <AddressMono address={address || ("0x" + "0".repeat(40) as any)} copyable={false} />
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-[1080px] px-[24px] pt-[64px]">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex flex-col items-center gap-[16px] text-center">
          <span className="inline-flex items-center gap-[8px] rounded-full px-[10px] py-[5px]" style={{ border: "1px solid var(--border-soft)", fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)", letterSpacing: "0.18em" }}>
            STEP 1 / 2 · CHOOSE YOUR SIDE
          </span>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px,6vw,68px)", lineHeight: 1, letterSpacing: "-0.025em", color: "var(--text)" }}>
            How will you use VERDIKT?
          </h1>
          <p style={{ fontFamily: "var(--font-sans)", fontSize: 15.5, color: "var(--text-muted)", maxWidth: 540, lineHeight: 1.55 }}>
            You can hold both roles from the same wallet later. For now, pick the side you came here to play.
          </p>
        </motion.div>

        <div className="mx-auto mt-[48px] grid grid-cols-1 gap-[20px] md:grid-cols-2">
          <RoleCard role="employer" selected={selected === "employer"} onSelect={() => choose("employer")} />
          <RoleCard role="candidate" selected={selected === "candidate"} onSelect={() => choose("candidate")} />
        </div>
      </section>
    </div>
  );
}
