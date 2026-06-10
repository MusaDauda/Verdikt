import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { Check, X, Loader2, AlertTriangle } from "lucide-react";
import type { TxState } from "../../chain/types";
import { ExplorerLink } from "./ExplorerLink";

interface Props {
  state: TxState;
  onDismiss?: () => void;
  autoDismissMs?: number;
}

/** Inline toast — sits in a fixed slot at bottom right of the viewport. */
export function TxToast({ state, onDismiss, autoDismissMs = 6000 }: Props) {
  useEffect(() => {
    if (state.phase === "success" && onDismiss) {
      const t = setTimeout(onDismiss, autoDismissMs);
      return () => clearTimeout(t);
    }
  }, [state, autoDismissMs, onDismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[24px] z-[60] flex justify-center px-[16px]">
      <AnimatePresence>
        {state.phase !== "idle" && (
          <motion.div
            key={state.phase + (("txHash" in state && state.txHash) || "")}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex w-full max-w-[420px] items-start gap-[12px] rounded-[12px] px-[14px] py-[12px]"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              boxShadow: "0 18px 40px -10px rgba(0,0,0,0.6)",
            }}
          >
            <div className="mt-[2px] grid place-items-center rounded-full" style={{ width: 26, height: 26, background: "var(--surface-2)" }}>
              {state.phase === "pending" && <Loader2 size={13} className="animate-spin" style={{ color: "var(--warning)" }} />}
              {state.phase === "success" && <Check size={14} style={{ color: "var(--success)" }} />}
              {state.phase === "error" && <AlertTriangle size={13} style={{ color: "var(--danger)" }} />}
            </div>
            <div className="flex flex-1 flex-col gap-[4px]">
              <div className="flex items-center gap-[8px]">
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 500, color: "var(--text)" }}>
                  {state.phase === "pending" ? "Sending transaction" : state.phase === "success" ? "Confirmed" : "Transaction failed"}
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-faint)", letterSpacing: "0.06em" }}>
                  · {state.label.toUpperCase()}
                </span>
              </div>
              {state.phase === "success" && <ExplorerLink txHash={state.txHash} />}
              {state.phase === "error" && (
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>{state.message}</span>
              )}
              {state.phase === "pending" && (
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-muted)" }}>Waiting for inclusion on Somnia testnet…</span>
              )}
            </div>
            {onDismiss && (
              <button onClick={onDismiss} className="grid place-items-center rounded-[6px] transition-colors hover:bg-[var(--surface-2)]" style={{ width: 22, height: 22, color: "var(--text-faint)" }}>
                <X size={13} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
