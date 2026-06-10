/**
 * Chain adapter barrel.
 * Everything else in the app should import from here (or the hooks) instead of
 * directly from "./mockChain".
 *
 * Mode:
 *   - "mock" (default): the original in-memory demo, zero RPC, instant feedback.
 *   - "live": talks to the deployed contracts on Somnia via ethers.
 *
 * You can flip at runtime with setChainMode("live") (e.g. from a dev toggle or env).
 */

import { chain as mockChain, newTxHash, newAddress } from "./mockChain";
import { getLiveChain, resetLiveChain, type RealChain } from "./realChain";
import type { Address } from "./types";

export type ChainMode = "mock" | "live";

// Default to "live" (real contracts on Somnia) for the demo.
// The addresses in config.ts are live (deployed + seeded via deploy-screener.ts + e2e-fallback.ts).
// Real on-chain txs (post job with metadata, apply, demoComplete screening, decisions, leaderboard) work
// when a wallet is connected (especially the original deployer for employer actions).
let currentMode: ChainMode = "live";

export function getChainMode(): ChainMode {
  return currentMode;
}

export function setChainMode(mode: ChainMode) {
  currentMode = mode;
}

const live = getLiveChain();

/**
 * Caches for live mode so that hooks like useJobs(), useProfile() etc.
 * always return plain values (never Promises) to the UI components.
 * Async fetches update the caches and notify via live.notifyDataChange() so the
 * tick + useSyncExternalStore re-runs the hooks with fresh data.
 */
let lastJobs: any[] = [];
let lastOpenJobs: any[] = [];
const jobsById = new Map<number, any>();
const profilesByAddr = new Map<string, any>();
let lastAppsByCandidate = new Map<string, any[]>();
const appsByJob = new Map<number, any[]>();
let lastTopEmployers: any[] = [];
let lastTopCandidates: any[] = [];

/**
 * The chain surface used by the entire frontend (hooks, screens, ApplyButton, etc.).
 * When mode === "live", every write is a real transaction against the smart contracts.
 * Reads use last-known caches for sync return to hooks + background refresh.
 */
export const chain = {
  get events() { return currentMode === "live" ? live.events : mockChain.events; },
  subscribe(fn: any) { return currentMode === "live" ? live.subscribe(fn) : mockChain.subscribe(fn); },

  // Jobs
  postJob: async (i: any) => {
    if (currentMode === "live") {
      const job = await live.postJob(i);
      // refresh lists
      try {
        const ls = await live.listJobs();
        lastJobs = ls;
        ls.forEach((j: any) => jobsById.set(j.id, j));
        live.notifyDataChange?.();
      } catch {}
      return job;
    }
    return mockChain.postJob(i);
  },
  closeJob: (id: number) => currentMode === "live" ? live.closeJob(id) : mockChain.closeJob(id),
  getJob: (id: number) => {
    if (currentMode === "live") {
      const cached = jobsById.get(id);
      live.getJob(id).then(j => {
        if (j) {
          jobsById.set(id, j);
          live.notifyDataChange?.();
        }
      }).catch(() => {});
      return cached;
    }
    return mockChain.getJob(id);
  },
  listJobs: () => {
    if (currentMode === "live") {
      live.listJobs().then(ls => {
        lastJobs = ls;
        ls.forEach((j: any) => jobsById.set(j.id, j));
        live.notifyDataChange?.();
      }).catch(() => {});
      return lastJobs;
    }
    return mockChain.listJobs();
  },
  listOpenJobs: () => {
    if (currentMode === "live") {
      live.listOpenJobs().then(ls => {
        lastOpenJobs = ls;
        ls.forEach((j: any) => jobsById.set(j.id, j));
        live.notifyDataChange?.();
      }).catch(() => {});
      return lastOpenJobs;
    }
    return mockChain.listOpenJobs();
  },
  listJobsByEmployer: (a: any) => {
    if (currentMode === "live") {
      live.listJobsByEmployer(a).then(ls => {
        ls.forEach((j: any) => jobsById.set(j.id, j));
        live.notifyDataChange?.();
      }).catch(() => {});
      return lastJobs.filter((j: any) => j.employer?.toLowerCase?.() === (a || '').toLowerCase?.());
    }
    return mockChain.listJobsByEmployer(a);
  },

  // Applications
  applyToJob: async (j: number, c: any) => {
    if (currentMode === "live") {
      const app = await live.applyToJob(j, c);
      // refresh app lists
      try {
        const byJob = await live.listApplicationsByJob(j);
        const byCand = await live.listApplicationsByCandidate(c);
        appsByJob.set(j, byJob);
        lastAppsByCandidate.set(c, byCand);
        live.notifyDataChange?.();
      } catch {}
      return app;
    }
    return mockChain.applyToJob(j, c);
  },
  hasApplied: (j: number, c: any) => currentMode === "live" ? live.hasApplied(j, c) : mockChain.hasApplied(j, c),
  listApplicationsByCandidate: (a: any) => {
    if (currentMode === "live") {
      live.listApplicationsByCandidate(a).then(list => {
        lastAppsByCandidate.set(a, list);
        live.notifyDataChange?.();
      }).catch(() => {});
      return lastAppsByCandidate.get(a) ?? [];
    }
    return mockChain.listApplicationsByCandidate(a);
  },
  listApplicationsByJob: (j: number) => {
    if (currentMode === "live") {
      live.listApplicationsByJob(j).then(list => {
        appsByJob.set(j, list);
        live.notifyDataChange?.();
      }).catch(() => {});
      return appsByJob.get(j) ?? [];
    }
    return mockChain.listApplicationsByJob(j);
  },

  // Profiles
  upsertProfile: async (p: any) => {
    if (currentMode === "live") {
      const prof = await live.upsertProfile(p);
      try {
        const fresh = await live.getProfile(p.wallet);
        if (fresh) profilesByAddr.set(p.wallet, fresh);
        live.notifyDataChange?.();
      } catch {}
      return prof;
    }
    return mockChain.upsertProfile(p);
  },
  getProfile: (a: any) => {
    if (currentMode === "live") {
      const cached = profilesByAddr.get(a);
      live.getProfile(a).then(p => {
        if (p) {
          profilesByAddr.set(a, p);
          live.notifyDataChange?.();
        }
      }).catch(() => {});
      return cached;
    }
    return mockChain.getProfile(a);
  },

  // Decisions & leaderboard
  recordDecision: async (id: number, accept: boolean) => {
    if (currentMode === "live") {
      const tx = await live.recordDecision(id, accept);
      // refresh relevant data
      try {
        const ls = await live.listJobs();
        lastJobs = ls; ls.forEach((j:any)=>jobsById.set(j.id,j));
        const topsE = await live.topEmployers(10);
        const topsC = await live.topCandidates(10);
        lastTopEmployers = topsE;
        lastTopCandidates = topsC;
        live.notifyDataChange?.();
      } catch {}
      return tx;
    }
    return mockChain.recordDecision(id, accept);
  },

  topEmployers: (n = 10) => {
    if (currentMode === "live") {
      live.topEmployers(n).then(list => {
        lastTopEmployers = list;
        live.notifyDataChange?.();
      }).catch(() => {});
      return lastTopEmployers;
    }
    return mockChain.topEmployers(n);
  },
  topCandidates: (n = 10) => {
    if (currentMode === "live") {
      live.topCandidates(n).then(list => {
        lastTopCandidates = list;
        live.notifyDataChange?.();
      }).catch(() => {});
      return lastTopCandidates;
    }
    return mockChain.topCandidates(n);
  },

  getScreening: (id: number) => currentMode === "live" ? live.getScreening(id) : Promise.resolve(undefined),

  newTxHash: () => (mockChain as any).newTxHash ? (mockChain as any).newTxHash() : `0x${"0".repeat(64)}` as any,
  newAddress: () => (mockChain as any).newAddress ? (mockChain as any).newAddress() : `0x${"0".repeat(40)}` as any,
};

// Make newTxHash available for useTx.ts
export const newTxHash = (mockChain as any).newTxHash || (() => `0x${"0".repeat(64)}` as any);

export { chain as mockChain } from "./mockChain";

export * from "./types";
export * from "./useChain";
export * from "./useWallet";
export * from "./useTx";
export { seedDemoChain, demoWallets } from "./seed";
export { getLiveChain, type RealChain } from "./realChain";
export { ADDRESSES, type ContractAddresses, ADDRESSES_READY, isPlaceholderAddress } from "./config";
