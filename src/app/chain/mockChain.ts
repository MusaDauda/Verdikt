import type {
  Address,
  Application,
  ChainEvent,
  Job,
  Profile,
  Recommendation,
  TxHash,
} from "./types";

type Listener = (e: ChainEvent) => void;

function randomHex(len: number): string {
  let s = "";
  const chars = "0123456789abcdef";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * 16)];
  return s;
}

export function newTxHash(): TxHash {
  return `0x${randomHex(64)}` as TxHash;
}

export function newAddress(): Address {
  return `0x${randomHex(40)}` as Address;
}

function deterministicScore(jobId: number, candidate: Address): number {
  let h = 2166136261 >>> 0;
  const str = `${jobId}:${candidate}`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const base = (h >>> 0) % 101; // 0..100
  // Bias slightly upward so the demo lands mostly in 55–95 range — feels real
  return Math.min(100, Math.round(base * 0.55 + 35));
}

function recommendationFor(score: number): Recommendation {
  if (score < 40) return "reject";
  if (score < 75) return "interview";
  return "strong_hire";
}

class MockChain {
  jobs = new Map<number, Job>();
  profiles = new Map<Address, Profile>();
  apps = new Map<number, Application>();
  events: ChainEvent[] = [];
  private listeners = new Set<Listener>();
  private jobSeq = 0;
  private appSeq = 0;

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(e: ChainEvent) {
    this.events.unshift(e);
    if (this.events.length > 80) this.events.pop();
    this.listeners.forEach((l) => l(e));
  }

  /* ---------------- profiles ---------------- */
  upsertProfile(p: Omit<Profile, "createdAt" | "reputation"> & { reputation?: number }): Profile {
    const existing = this.profiles.get(p.wallet);
    const full: Profile = {
      ...p,
      createdAt: existing?.createdAt ?? Date.now(),
      reputation: existing?.reputation ?? p.reputation ?? 0,
    };
    this.profiles.set(p.wallet, full);
    if (!existing) this.emit({ kind: "ProfileCreated", candidate: p.wallet, at: Date.now() });
    return full;
  }

  getProfile(addr: Address): Profile | undefined {
    return this.profiles.get(addr);
  }

  /* ---------------- jobs ---------------- */
  postJob(input: Omit<Job, "id" | "status" | "postedAt" | "txHash">): Job {
    const id = ++this.jobSeq;
    const job: Job = {
      ...input,
      id,
      status: "Open",
      postedAt: Date.now(),
      txHash: newTxHash(),
    };
    this.jobs.set(id, job);
    this.emit({ kind: "JobPosted", jobId: id, employer: job.employer, txHash: job.txHash, at: job.postedAt });
    return job;
  }

  listOpenJobs(): Job[] {
    return [...this.jobs.values()].filter((j) => j.status === "Open").sort((a, b) => b.postedAt - a.postedAt);
  }

  listJobs(): Job[] {
    return [...this.jobs.values()].sort((a, b) => b.postedAt - a.postedAt);
  }

  listJobsByEmployer(addr: Address): Job[] {
    return this.listJobs().filter((j) => j.employer === addr);
  }

  getJob(id: number): Job | undefined {
    return this.jobs.get(id);
  }

  closeJob(id: number) {
    const j = this.jobs.get(id);
    if (j) {
      j.status = "Closed";
      this.jobs.set(id, j);
    }
  }

  /* ---------------- applications + screening ---------------- */
  hasApplied(jobId: number, candidate: Address): Application | undefined {
    return [...this.apps.values()].find((a) => a.jobId === jobId && a.candidate === candidate);
  }

  listApplicationsByCandidate(addr: Address): Application[] {
    return [...this.apps.values()].filter((a) => a.candidate === addr).sort((a, b) => b.submittedAt - a.submittedAt);
  }

  listApplicationsByJob(jobId: number): Application[] {
    return [...this.apps.values()].filter((a) => a.jobId === jobId);
  }

  applyToJob(jobId: number, candidate: Address): Application {
    const txHash = newTxHash();
    const id = ++this.appSeq;
    const app: Application = {
      id,
      jobId,
      candidate,
      status: "Pending",
      submittedAt: Date.now(),
      txHash,
    };
    this.apps.set(id, app);
    this.emit({ kind: "ApplicationSubmitted", appId: id, jobId, candidate, txHash, at: app.submittedAt });

    // Stage 2: screening requested
    setTimeout(() => {
      const requestTxHash = newTxHash();
      const cur = this.apps.get(id);
      if (!cur) return;
      cur.status = "Screening";
      cur.screening = { appId: id, score: 0, recommendation: "interview", done: false, requestTxHash };
      this.apps.set(id, cur);
      this.emit({ kind: "ScreeningRequested", appId: id, txHash: requestTxHash, at: Date.now() });
    }, 1400);

    // Stage 3: screening completed
    setTimeout(() => {
      const cur = this.apps.get(id);
      if (!cur) return;
      const score = deterministicScore(jobId, candidate);
      const recommendation = recommendationFor(score);
      const resultTxHash = newTxHash();
      cur.status = "Screened";
      cur.screening = { ...(cur.screening ?? { appId: id, requestTxHash: newTxHash() }), score, recommendation, done: true, resultTxHash };
      this.apps.set(id, cur);
      this.emit({ kind: "ScreeningCompleted", appId: id, score, recommendation, txHash: resultTxHash, at: Date.now() });

      // Tiny reputation bump for candidate just for submitting + getting screened
      const p = this.profiles.get(candidate);
      if (p) {
        p.reputation = p.reputation + Math.round(score / 25);
        this.profiles.set(candidate, p);
        this.emit({ kind: "ReputationUpdated", account: candidate, newScore: p.reputation, at: Date.now() });
      }
    }, 4200);

    return app;
  }

  recordDecision(appId: number, accept: boolean): TxHash {
    const app = this.apps.get(appId);
    if (!app) throw new Error("Application not found");
    const txHash = newTxHash();
    app.status = accept ? "Accepted" : "Rejected";
    this.apps.set(appId, app);
    this.emit({ kind: "DecisionMade", appId, accepted: accept, txHash, at: Date.now() });

    const candidate = this.profiles.get(app.candidate);
    const job = this.jobs.get(app.jobId);
    const employer = job ? this.profiles.get(job.employer) : undefined;
    const delta = accept ? 18 : 4;
    if (candidate) {
      candidate.reputation = candidate.reputation + (accept ? 22 : 0);
      this.profiles.set(candidate.wallet, candidate);
      this.emit({ kind: "ReputationUpdated", account: candidate.wallet, newScore: candidate.reputation, at: Date.now() });
    }
    if (employer) {
      employer.reputation = employer.reputation + delta;
      this.profiles.set(employer.wallet, employer);
      this.emit({ kind: "ReputationUpdated", account: employer.wallet, newScore: employer.reputation, at: Date.now() });
    }
    return txHash;
  }

  /* ---------------- leaderboard ---------------- */
  topEmployers(n = 10): Profile[] {
    return [...this.profiles.values()].filter((p) => p.role === "employer").sort((a, b) => b.reputation - a.reputation).slice(0, n);
  }
  topCandidates(n = 10): Profile[] {
    return [...this.profiles.values()].filter((p) => p.role === "candidate").sort((a, b) => b.reputation - a.reputation).slice(0, n);
  }
}

export const chain = new MockChain();
