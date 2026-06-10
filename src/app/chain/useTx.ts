import { useCallback, useState } from "react";
import type { TxHash, TxState } from "./types";
import { newTxHash } from "./index"; // mock or real (real rarely needs the fake)

interface RunOptions {
  label: string;
  /** If returns a TxHash use it; otherwise we generate one. */
  action?: () => TxHash | void | Promise<TxHash | void>;
  /** Simulated chain confirmation latency (ms). */
  latency?: number;
}

export function useTx() {
  const [state, setState] = useState<TxState>({ phase: "idle" });

  const run = useCallback(async (opts: RunOptions) => {
    setState({ phase: "pending", label: opts.label });
    try {
      const userHash = await opts.action?.();
      await new Promise((r) => setTimeout(r, opts.latency ?? 900));
      const txHash = (userHash as TxHash) ?? newTxHash();
      setState({ phase: "success", label: opts.label, txHash });
      return txHash;
    } catch (e) {
      const message = e instanceof Error ? e.message : "Transaction reverted";
      setState({ phase: "error", label: opts.label, message });
      throw e;
    }
  }, []);

  const reset = useCallback(() => setState({ phase: "idle" }), []);

  return { state, run, reset };
}
