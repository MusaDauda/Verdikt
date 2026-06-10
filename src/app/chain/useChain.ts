import { useEffect, useSyncExternalStore } from "react";
import { chain, getChainMode, getLiveChain } from "./index"; // goes through mock or real adapter
import type { Address, Application, ChainEvent, Job, Profile } from "./types";

function useChainTick(): number {
  return useSyncExternalStore(
    (cb) => chain.subscribe(() => cb()),
    () => {
      const len = chain.events.length;
      if (getChainMode() === "live") {
        try {
          const l = getLiveChain();
          const v = (l as any).getVersion ? (l as any).getVersion() : 0;
          return len + (v % 1_000_000);
        } catch {
          return len;
        }
      }
      return len;
    },
    () => 0,
  );
}

export function useJobs(): Job[] {
  useChainTick();
  return chain.listJobs();
}

export function useOpenJobs(): Job[] {
  useChainTick();
  return chain.listOpenJobs();
}

export function useJob(id: number | null): Job | undefined {
  useChainTick();
  return id == null ? undefined : chain.getJob(id);
}

export function useJobsByEmployer(addr: Address | null): Job[] {
  useChainTick();
  return addr ? chain.listJobsByEmployer(addr) : [];
}

export function useApplicationsByCandidate(addr: Address | null): Application[] {
  useChainTick();
  return addr ? chain.listApplicationsByCandidate(addr) : [];
}

export function useApplicationsByJob(jobId: number | null): Application[] {
  useChainTick();
  return jobId == null ? [] : chain.listApplicationsByJob(jobId);
}

export function useProfile(addr: Address | null): Profile | undefined {
  useChainTick();
  return addr ? chain.getProfile(addr) : undefined;
}

export function useApplicationFor(jobId: number | null, candidate: Address | null): Application | undefined {
  useChainTick();
  if (jobId == null || !candidate) return undefined;
  return chain.hasApplied(jobId, candidate);
}

export function useEvents(limit = 12): ChainEvent[] {
  useChainTick();
  return chain.events.slice(0, limit);
}

export function useLeaderboard(): { employers: Profile[]; candidates: Profile[] } {
  useChainTick();
  return { employers: chain.topEmployers(10), candidates: chain.topCandidates(10) };
}

/* Optional one-shot effect for screen-level event hooks */
export function useOnChainEvent(handler: (e: ChainEvent) => void) {
  useEffect(() => chain.subscribe(handler), [handler]);
}
