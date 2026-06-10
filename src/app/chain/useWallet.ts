import { createContext, useContext } from "react";
import type { Address, Role } from "./types";

export interface WalletState {
  connected: boolean;
  address: Address | null;
  role: Role | null;
  /** present after Role Select; persists "has a profile" */
  hasProfile: boolean;
  connect: (addr: Address) => void;
  disconnect: () => void;
  setRole: (r: Role) => void;
  setHasProfile: (v: boolean) => void;
}

export const WalletCtx = createContext<WalletState | null>(null);

export function useWallet(): WalletState {
  const c = useContext(WalletCtx);
  if (!c) throw new Error("WalletCtx missing");
  return c;
}
