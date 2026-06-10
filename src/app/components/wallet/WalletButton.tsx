import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LogOut, Wallet } from "lucide-react";
import { useWallet } from "../../chain/useWallet";
import { useProfile } from "../../chain/useChain";
import { AddressMono } from "../common/AddressMono";
import { demoWallets, setChainMode } from "../../chain";
import type { Address } from "../../chain/types";

interface Props {
  size?: "sm" | "md" | "lg";
  onConnected?: (addr: Address) => void;
}

export function WalletButton({ size = "md", onConnected }: Props) {
  const { connected, address, connect, disconnect, connectRealWallet } = useWallet();
  const profile = useProfile(address);
  const [open, setOpen] = useState(false);
  const [connecting, setConnecting] = useState<Address | null>(null);

  if (connected && address) {
    return (
      <div className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-[10px] rounded-full transition-colors hover:bg-[var(--surface-2)]"
          style={{ padding: "6px 12px 6px 6px", border: "1px solid var(--border-strong)", background: "var(--surface)" }}
        >
          <span className="grid place-items-center rounded-full" style={{ width: 24, height: 24, background: "linear-gradient(135deg, #9F8AF0, #5842B0)", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600, color: "var(--text)" }}>
            {(profile?.handle?.[0] ?? "0x").toString().toUpperCase().slice(0, 1)}
          </span>
          <AddressMono address={address} copyable={false} />
          <ChevronDown size={13} color="var(--text-faint)" />
        </button>
        <AnimatePresence>
          {open && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 top-[calc(100%+8px)] z-50 w-[240px] rounded-[12px] p-[6px]"
                style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", boxShadow: "0 18px 40px -10px rgba(0,0,0,0.6)" }}
              >
                <div className="flex flex-col gap-[2px] p-[10px]">
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>
                    CONNECTED · DEMO (MOCK)
                  </span>
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--text)" }}>{profile?.handle ?? "Anonymous"}</span>
                  <AddressMono address={address} short={false} />
                </div>
                <button
                  onClick={() => { setOpen(false); disconnect(); }}
                  className="flex w-full items-center gap-[10px] rounded-[8px] px-[10px] py-[8px] text-left transition-colors hover:bg-[var(--surface-2)]"
                  style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-muted)" }}
                >
                  <LogOut size={13} />
                  Disconnect
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-[10px] rounded-[10px] transition-all duration-150 active:translate-y-[1px]"
        style={{
          padding: size === "lg" ? "14px 22px" : size === "sm" ? "7px 14px" : "10px 18px",
          background: "var(--primary)",
          color: "var(--text)",
          fontFamily: "var(--font-sans)",
          fontSize: size === "lg" ? 15 : 13,
          fontWeight: 500,
          boxShadow: "0 0 0 1px rgba(255,255,255,0.06) inset, 0 12px 28px -10px rgba(110,86,207,0.55)",
        }}
      >
        <Wallet size={size === "lg" ? 16 : 14} />
        Connect wallet
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 top-[calc(100%+8px)] z-50 w-[300px] rounded-[12px] p-[6px]"
              style={{ background: "var(--surface)", border: "1px solid var(--border-strong)", boxShadow: "0 18px 40px -10px rgba(0,0,0,0.6)" }}
            >
              <div className="p-[10px]">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>REAL WALLET (SMART CONTRACTS)</span>
              </div>
              <button
                onClick={async () => {
                  setOpen(false);
                  await (connectRealWallet as any)?.();
                }}
                className="flex w-full items-center gap-[10px] rounded-[8px] px-[10px] py-[10px] text-left transition-colors hover:bg-[var(--surface-2)] mb-2"
                style={{ border: "1px solid var(--border-strong)" }}
              >
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text)" }}>Connect real wallet (injected)</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--primary)", letterSpacing: "0.14em", marginLeft: "auto" }}>LIVE</span>
              </button>

              <div className="p-[6px]">
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.18em" }}>DEMO IDENTITIES (MOCK)</span>
              </div>
              {demoWallets.map((w) => (
                <button
                  key={w.addr}
                  disabled={!!connecting}
                  onClick={async () => {
                    setConnecting(w.addr);
                    await new Promise((r) => setTimeout(r, 550));
                    setChainMode("mock");  // demo identities only work with mock (no signer)
                    connect(w.addr);
                    setConnecting(null);
                    setOpen(false);
                    onConnected?.(w.addr);
                  }}
                  className="flex w-full items-center justify-between gap-[10px] rounded-[8px] px-[10px] py-[10px] text-left transition-colors hover:bg-[var(--surface-2)] disabled:opacity-60"
                >
                  <div className="flex flex-col gap-[2px]">
                    <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text)" }}>{w.label}</span>
                    <AddressMono address={w.addr} copyable={false} />
                  </div>
                  {connecting === w.addr ? (
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>connecting…</span>
                  ) : (
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-faint)", letterSpacing: "0.14em" }}>{w.role.toUpperCase()}</span>
                  )}
                </button>
              ))}
              <div className="p-[10px]" style={{ borderTop: "1px solid var(--border-soft)" }}>
                <p style={{ fontFamily: "var(--font-sans)", fontSize: 11, color: "var(--text-faint)" }}>Demo identities = mock (fast, no signer). "Connect real wallet" = live on-chain txs (needs injected wallet + gas + correct network + employer role via role-select).</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
