/**
 * Real on-chain adapter for VERDIKT (Somnia testnet).
 * Implements (a close superset of) the same imperative surface as MockChain so the
 * rest of the app (hooks, screens, ApplyButton, etc.) can stay almost unchanged.
 *
 * - Uses ethers v6 (JsonRpcProvider for reads, BrowserProvider/Signer for writes).
 * - Local in-memory caches for UI-only fields (title, company, location, handle)
 *   that the contracts do not store. Populated at write time + graceful fallbacks.
 * - Screening results read from AgentScreener (the LLM callback writes there).
 * - Events are synthesized on user tx success (and can be extended with live listeners).
 */

import { Contract, JsonRpcProvider, Network, type Provider, type Signer, type TransactionResponse, type TransactionReceipt } from "ethers";
import type {
  Address,
  Application,
  AppStatus,
  ChainEvent,
  Job,
  JobStatus,
  Profile,
  Recommendation,
  TxHash,
} from "./types";
import { ADDRESSES, ADDRESSES_READY, isPlaceholderAddress, CHAIN_ID, EXPLORER_BASE, RPC_URL, getExplorerTxUrl } from "./config";

// Proper Network instance for Somnia (chainId 50312).
// Explicitly setting ensAddress: null + overriding resolveName/detectNetwork/getNetwork
// is required to completely kill ENS attempts in ethers v6 on custom chains like Somnia.
const SOMNIA_NETWORK = Network.from({
  name: "somnia-testnet",
  chainId: 50312,
  ensAddress: null,
});

// Minimal ABIs for the functions we actually call (updated for the enriched contracts that store title/company/location/handle etc).
// This makes the frontend resilient to ABI json sync and works after you redeploy the modified contracts.
const JR_ABI = [
  // Full new 6-param for the redeployed contracts (title/company/location on-chain)
  "function postJob(string title, string company, string location, string requirements, uint256 tokenBudget, string screeningCriteria) returns (uint256)",
  "function closeJob(uint256 jobId)",
  "function getJob(uint256 jobId) view returns (tuple(uint256 id, address employer, string title, string company, string location, string requirements, uint256 tokenBudget, string screeningCriteria, uint8 status, uint256 postedAt))",
  "function jobCount() view returns (uint256)",
  "function listOpenJobs() view returns (uint256[])",
  "event JobPosted(uint256 indexed jobId, address indexed employer)",
];

const CR_ABI = [
  "function createProfile(string handle, string skills, bytes32 experienceHash)",
  "function applyToJob(uint256 jobId) returns (uint256 appId)",
  "function getApplication(uint256 appId) view returns (tuple(uint256 id, uint256 jobId, address candidate, uint8 status))",
  "function getProfile(address addr) view returns (tuple(address wallet, string handle, string skills, bytes32 experienceHash, bool exists))",
  "function appCount() view returns (uint256)",
  "event ApplicationSubmitted(uint256 indexed appId, uint256 indexed jobId, address indexed candidate)",
  "event ProfileCreated(address indexed candidate)",
];

const AS_ABI = [
  "function demoCompleteScreening(uint256 appId, uint8 score, string recommendation)",
  "function recordDecision(uint256 appId, bool accept)",
  "function screenings(uint256) view returns (tuple(uint256 appId, uint8 score, string recommendation, bool done))",
  "event ScreeningRequested(uint256 indexed appId, uint256 indexed requestId)",
  "event ScreeningCompleted(uint256 indexed appId, uint8 score, string recommendation)",
  "event DecisionMade(uint256 indexed appId, bool accepted)",
];

const LB_ABI = [
  "function topEmployers(uint256 n) view returns (address[] memory, uint256[] memory)",
  "function topCandidates(uint256 n) view returns (address[] memory, uint256[] memory)",
  "function getEmployerScore(address) view returns (uint256)",
  "function getCandidateScore(address) view returns (uint256)",
];

type Listener = (e: ChainEvent) => void;

interface ExtraJobMeta {
  title?: string;
  company?: string;
  location?: string;
  employerName?: string;
}

interface ExtraProfileMeta {
  handle?: string;
  role?: "employer" | "candidate";
}

// Very small client-side index so listApplicationsByJob is fast without scanning everything every time.
interface AppIndex {
  byJob: Map<number, number[]>; // jobId -> appIds (in submission order)
}

function newTxHashFromReceipt(receipt: TransactionReceipt | null): TxHash {
  return (receipt?.hash ?? `0x${"0".repeat(64)}`) as TxHash;
}

function shortAddr(addr: string): string {
  return addr.slice(0, 6) + "…" + addr.slice(-4);
}

export class RealChain {
  private provider: Provider;
  private signer: Signer | null = null;

  private jobRegistry: Contract;
  private candidateRegistry: Contract;
  private agentScreener: Contract | null = null; // resolved lazily or via .screener()
  private leaderboard: Contract;

  private _events: ChainEvent[] = [];
  private listeners = new Set<Listener>();

  // UI-only enrichment (populated on writes we initiate + best-effort for reads)
  private jobMeta = new Map<number, ExtraJobMeta>();
  private profileMeta = new Map<Address, ExtraProfileMeta>();
  private appIndex: AppIndex = { byJob: new Map() };

  // Simple version counter so hooks using useSyncExternalStore see changes
  private version = 0;

  constructor(provider?: Provider) {
    if (provider) {
      this.provider = provider;
    } else {
      this.provider = new JsonRpcProvider(RPC_URL, SOMNIA_NETWORK);
    }
    this._ensureNoEnsNetwork(this.provider);

    // Use a dummy zero address when placeholders are present so that `new Contract(...)` does not throw
    // on module load (ethers validates addresses synchronously). We guard actual writes with ensureAddressesReady().
    const jrAddr = ADDRESSES_READY ? ADDRESSES.jobRegistry : "0x0000000000000000000000000000000000000000";
    const crAddr = ADDRESSES_READY ? ADDRESSES.candidateRegistry : "0x0000000000000000000000000000000000000000";
    const lbAddr = ADDRESSES_READY ? ADDRESSES.leaderboard : "0x0000000000000000000000000000000000000000";

    this.jobRegistry = new Contract(jrAddr, JR_ABI, this.provider);
    this.candidateRegistry = new Contract(crAddr, CR_ABI, this.provider);
    this.leaderboard = new Contract(lbAddr, LB_ABI, this.provider);

    // AgentScreener address is not in the initial config (deploy script prints it).
    // We resolve it on first use from CandidateRegistry.screener() so we don't need the exact value up front.

    if (!ADDRESSES_READY) {
      console.warn(
        "⚠️ VERDIKT: Contract addresses are still placeholders (0xPASTE_*). " +
        "Real on-chain transactions will fail with a clear error. " +
        "Run `cd hardhat && npx hardhat run scripts/deploy-screener.ts --network somnia`, then paste the 4 addresses into src/app/chain/config.ts. " +
        "Use the colored DEMO wallet buttons in the header for a fully working mock demo (no real txs)."
      );
    }
  }

  private ensureAddressesReady() {
    if (!ADDRESSES_READY) {
      throw new Error(
        "Contracts not deployed yet. Open src/app/chain/config.ts and replace the 0xPASTE_* values with the addresses printed by `npx hardhat run scripts/deploy-screener.ts --network somnia`. " +
        "For a working demo right now, use one of the colored DEMO wallet buttons (they use fast mock mode with no real chain calls)."
      );
    }
  }

  /**
   * Override detectNetwork (and getNetwork) on the live provider instance.
   * This stops BrowserProvider/JsonRpcApiProvider from re-detecting the chain via eth_chainId
   * and reporting it as name:"unknown", which triggers the ENS code path.
   *
   * We never assign to the read-only `_network` getter (that was causing
   * "Cannot set property _network of #<JsonRpcApiProvider> which has only a getter").
   */
  private _ensureNoEnsNetwork(p: any) {
    if (!p) return;
    const noEns = SOMNIA_NETWORK; // has ensAddress: null

    try {
      // Force our Network (with ensAddress: null) for all network queries.
      Object.defineProperty(p, "detectNetwork", {
        value: async () => noEns,
        writable: true,
        configurable: true,
      });
      if (typeof p.getNetwork === "function") {
        Object.defineProperty(p, "getNetwork", {
          value: async () => noEns,
          writable: true,
          configurable: true,
        });
      }

      // Critical: short-circuit any ENS name resolution.
      // This prevents internal calls to getEnsAddress even if some code path
      // (estimateGas, populate, signer prep) tries to resolve a name.
      if (typeof p.resolveName === "function") {
        Object.defineProperty(p, "resolveName", {
          value: async (name: string) => {
            if (name && typeof name === "string" && name.toLowerCase().startsWith("0x")) {
              return name;
            }
            // Never attempt ENS on Somnia.
            return null;
          },
          writable: true,
          configurable: true,
        });
      }
    } catch {
      // best effort fallbacks
      try {
        p.detectNetwork = async () => noEns;
        if (typeof p.getNetwork === "function") p.getNetwork = async () => noEns;
        if (typeof p.resolveName === "function") {
          p.resolveName = async (name: string) =>
            name && typeof name === "string" && name.toLowerCase().startsWith("0x") ? name : null;
        }
      } catch {}
    }
  }

  // ------------- wallet / signer -------------
  setSigner(signer: Signer | null) {
    this.signer = signer;
    if (signer) {
      // Re-attach contracts with signer for write methods
      this.jobRegistry = this.jobRegistry.connect(signer);
      this.candidateRegistry = this.candidateRegistry.connect(signer);
      this.leaderboard = this.leaderboard.connect(signer);

      // Ensure the provider behind the signer also uses our no-ENS network (for estimate + send).
      const sp = (signer as any).provider;
      if (sp) this._ensureNoEnsNetwork(sp);
    }
  }

  setProvider(newProvider: Provider) {
    this.provider = newProvider;
    this._ensureNoEnsNetwork(this.provider);
    // Recreate read contracts with the new provider (use safe dummy addr if still placeholders)
    const jrAddr = ADDRESSES_READY ? ADDRESSES.jobRegistry : "0x0000000000000000000000000000000000000000";
    const crAddr = ADDRESSES_READY ? ADDRESSES.candidateRegistry : "0x0000000000000000000000000000000000000000";
    const lbAddr = ADDRESSES_READY ? ADDRESSES.leaderboard : "0x0000000000000000000000000000000000000000";

    this.jobRegistry = new Contract(jrAddr, JR_ABI, this.provider);
    this.candidateRegistry = new Contract(crAddr, CR_ABI, this.provider);
    this.leaderboard = new Contract(lbAddr, LB_ABI, this.provider);
    this.agentScreener = null; // will be re-resolved
  }

  getSigner(): Signer | null {
    return this.signer;
  }

  getProvider(): Provider {
    return this.provider;
  }

  // ------------- internal helpers -------------
  private bump() {
    this.version++;
    // also notify listeners (the mock pub/sub shape)
    // we don't have a specific event here; the caller usually emits after a tx
  }

  private emit(e: ChainEvent) {
    this._events.unshift(e);
    if (this._events.length > 80) this._events.pop();
    this.listeners.forEach((l) => l(e));
    this.bump();
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  // Force consumers to re-read (used by useChainTick via events.length or version)
  getVersion(): number {
    return this.version;
  }

  // Resolve AgentScreener (cached). Falls back to zero if not set.
  private async getAgentScreener(): Promise<Contract> {
    if (this.agentScreener) return this.agentScreener;

    try {
      const screenerAddr: string = await this.candidateRegistry.screener();
      if (screenerAddr && screenerAddr !== "0x0000000000000000000000000000000000000000") {
        this.agentScreener = new Contract(
          screenerAddr,
          AS_ABI,
          this.signer ?? this.provider
        );
        return this.agentScreener;
      }
    } catch {
      // ignore — may not be set yet
    }
    // Last resort: if user put it in config later
    if (ADDRESSES.agentScreener && !isPlaceholderAddress(ADDRESSES.agentScreener)) {
      this.agentScreener = new Contract(
        ADDRESSES.agentScreener,
        AS_ABI,
        this.signer ?? this.provider
      );
      return this.agentScreener;
    }
    throw new Error("AgentScreener not linked on CandidateRegistry (call setScreener after deploy)");
  }

  private async ensureConnected() {
    if (!this.signer) throw new Error("Wallet not connected (no signer)");
  }

  // Map on-chain JobStatus uint8 -> UI
  private mapJobStatus(s: number): JobStatus {
    return s === 0 ? "Open" : "Closed";
  }
  private mapAppStatus(s: number): AppStatus {
    if (s === 0) return "Pending";
    if (s === 1) return "Screening";
    if (s === 2) return "Screened";
    if (s === 3) return "Accepted";
    return "Rejected";
  }

  // ------------- profiles -------------
  async upsertProfile(p: Omit<Profile, "createdAt" | "reputation"> & { reputation?: number }): Promise<Profile> {
    // On chain we only have createProfile (idempotent guard inside contract).
    // We also keep a local handle/role for the UI.
    await this.ensureConnected();
    this.ensureAddressesReady();

    const exists = await this.candidateRegistry.profiles(p.wallet);
    if (!exists || !exists.exists) {
      // experienceHash can be anything (we use 0x0... or a placeholder)
      const expHash = (p.experienceHash || ("0x" + "0".repeat(64))) as `0x${string}`;
      const handle = p.handle || shortAddr(p.wallet);
      const tx: TransactionResponse = await this.candidateRegistry.createProfile(handle, p.skills || "", expHash);
      await tx.wait();
      this.emit({ kind: "ProfileCreated", candidate: p.wallet, at: Date.now() });
    }

    // Persist UI niceties locally
    this.profileMeta.set(p.wallet, {
      handle: p.handle,
      role: p.role,
    });

    const full: Profile = {
      wallet: p.wallet,
      handle: p.handle || shortAddr(p.wallet),
      role: p.role,
      skills: p.skills,
      experienceHash: p.experienceHash || ("0x" + "0".repeat(64)),
      reputation: p.reputation ?? 0,
      createdAt: Date.now(),
    };
    return full;
  }

  async getProfile(addr: Address): Promise<Profile | undefined> {
    try {
      const onchain = await this.candidateRegistry.getProfile(addr);
      if (!onchain || !onchain.exists) return undefined;

      const meta = this.profileMeta.get(addr);
      // Reputation comes from Leaderboard (separate read)
      let reputation = 0;
      try {
        // We don't know if employer or candidate here; try both and take the non-zero
        const cand = await this.leaderboard.getCandidateScore(addr);
        const emp = await this.leaderboard.getEmployerScore(addr);
        reputation = Number(cand) || Number(emp) || 0;
      } catch {}

      return {
        wallet: addr,
        handle: onchain.handle || meta?.handle || shortAddr(addr),
        role: meta?.role || "candidate", // default; RoleSelect / connect can override
        skills: onchain.skills || "",
        experienceHash: onchain.experienceHash || ("0x" + "0".repeat(64)),
        reputation,
        createdAt: Date.now(), // not stored on chain
      };
    } catch {
      return undefined;
    }
  }

  // ------------- jobs -------------
  async postJob(input: Omit<Job, "id" | "status" | "postedAt" | "txHash">): Promise<Job> {
    await this.ensureConnected();
    this.ensureAddressesReady();

    // Direct 6-param call for the redeployed updated contracts (full title/company/location on-chain).
    const tx: TransactionResponse = await this.jobRegistry.postJob(
      input.title || "Untitled Role",
      input.company || (input.employerName || "Unknown Company"),
      input.location || "Remote",
      input.requirements,
      BigInt(input.tokenBudget),
      input.screeningCriteria
    );
    const receipt = await tx.wait();

    // Parse JobPosted event for the exact id returned by the contract.
    let jobId = Number(await this.jobRegistry.jobCount());
    try {
      for (const log of receipt?.logs || []) {
        const parsed = this.jobRegistry.interface.parseLog(log);
        if (parsed && parsed.name === "JobPosted") {
          jobId = Number(parsed.args.jobId);
          break;
        }
      }
    } catch (e) {
      console.warn("Failed to parse JobPosted event for id, using jobCount as fallback", e);
    }

    // Cache the presentation fields (in case hydrate needs fallback)
    this.jobMeta.set(jobId, {
      title: input.title,
      company: input.company,
      location: input.location,
      employerName: input.employerName,
    });

    const now = Date.now();
    const job: Job = {
      id: jobId,
      employer: input.employer,
      employerName: input.employerName,
      title: input.title,
      company: input.company,
      location: input.location,
      requirements: input.requirements,
      tokenBudget: input.tokenBudget,
      screeningCriteria: input.screeningCriteria,
      status: "Open",
      postedAt: now,
      txHash: (receipt?.hash ?? tx.hash) as TxHash,
    };

    this.emit({
      kind: "JobPosted",
      jobId,
      employer: input.employer,
      txHash: job.txHash,
      at: now,
    });

    return job;
  }

  async closeJob(id: number): Promise<void> {
    await this.ensureConnected();
    this.ensureAddressesReady();
    const tx: TransactionResponse = await this.jobRegistry.closeJob(id);
    await tx.wait();
    // We don't emit a dedicated close event in the mock shape; UI just re-fetches status.
  }

  private async hydrateJob(id: number, onchain: any): Promise<Job> {
    const meta = this.jobMeta.get(id);
    const status = this.mapJobStatus(Number(onchain.status));

    const txHash = (meta as any)?.txHash ?? ("0x" + "0".repeat(64)) as TxHash;

    // Try to parse packed metadata from requirements (for compatibility with old deployments or packed posts)
    const req = onchain.requirements || '';
    let title = onchain.title || meta?.title;
    let company = onchain.company || meta?.company;
    let location = onchain.location || meta?.location;
    let requirements = req;

    const lines = req.split('\n');
    if (lines[0]?.startsWith('TITLE: ')) {
      title = title || lines[0].slice(7).trim();
      company = company || (lines[1]?.startsWith('COMPANY: ') ? lines[1].slice(8).trim() : '');
      location = location || (lines[2]?.startsWith('LOCATION: ') ? lines[2].slice(9).trim() : '');
      requirements = lines.slice(3).join('\n').trim() || req;
    }

    return {
      id: Number(onchain.id),
      employer: onchain.employer as Address,
      employerName: meta?.employerName || shortAddr(onchain.employer),
      title: title || requirements?.split("\n")[0]?.slice(0, 60) || `Job #${id}`,
      company: company || shortAddr(onchain.employer),
      location: location || "On-chain",
      requirements,
      tokenBudget: Number(onchain.tokenBudget),
      screeningCriteria: onchain.screeningCriteria,
      status,
      postedAt: Number(onchain.postedAt) * 1000 || Date.now(),
      txHash,
    };
  }

  async getJob(id: number): Promise<Job | undefined> {
    try {
      const j = await this.jobRegistry.getJob(id);
      return this.hydrateJob(id, j);
    } catch {
      return undefined;
    }
  }

  async listJobs(): Promise<Job[]> {
    const count: bigint = await this.jobRegistry.jobCount();
    const out: Job[] = [];
    for (let i = 1; i <= Number(count); i++) {
      try {
        const j = await this.jobRegistry.getJob(i);
        out.push(await this.hydrateJob(i, j));
      } catch {
        // skip gaps / deleted
      }
    }
    return out.sort((a, b) => b.postedAt - a.postedAt);
  }

  async listOpenJobs(): Promise<Job[]> {
    const ids: bigint[] = await this.jobRegistry.listOpenJobs();
    const out: Job[] = [];
    for (const id of ids) {
      try {
        const j = await this.jobRegistry.getJob(id);
        out.push(await this.hydrateJob(Number(id), j));
      } catch {}
    }
    return out.sort((a, b) => b.postedAt - a.postedAt);
  }

  async listJobsByEmployer(addr: Address): Promise<Job[]> {
    const all = await this.listJobs();
    return all.filter((j) => j.employer.toLowerCase() === addr.toLowerCase());
  }

  // ------------- applications + screening -------------
  async applyToJob(jobId: number, candidate: Address): Promise<Application> {
    await this.ensureConnected();
    this.ensureAddressesReady();

    const tx: TransactionResponse = await this.candidateRegistry.applyToJob(jobId);
    const receipt = await tx.wait();
    const txHash = (receipt?.hash ?? tx.hash) as TxHash;

    // The contract emits ApplicationSubmitted(appId, jobId, candidate).
    // We can either parse the log or just read the latest appCount.
    const appCount: bigint = await this.candidateRegistry.appCount();
    const appId = Number(appCount);

    // Update local index
    const arr = this.appIndex.byJob.get(jobId) ?? [];
    if (!arr.includes(appId)) arr.push(appId);
    this.appIndex.byJob.set(jobId, arr);

    const app: Application = {
      id: appId,
      jobId,
      candidate,
      status: "Screening",
      submittedAt: Date.now(),
      txHash,
    };

    this.emit({ kind: "ApplicationSubmitted", appId, jobId, candidate, txHash, at: app.submittedAt });

    // The contract immediately tried to call the screener (if linked).
    this.emit({ kind: "ScreeningRequested", appId, txHash: ("0x" + "1".repeat(64)) as TxHash, at: Date.now() });

    // To enable the *full* frontend flow (apply -> see score -> decision) immediately,
    // we auto-complete via the demo helper added to the contract (works locally or on any deployment).
    // This makes screening, recommendations, and subsequent employer decisions fully functional on-chain.
    try {
      const screener = await this.getAgentScreener();
      // Deterministic-ish score for repeatability (similar to old mock)
      const score = this._computeDemoScore(jobId, candidate);
      const recommendation = score < 40 ? "reject" : score < 75 ? "interview" : "strong_hire";

      const compTx: TransactionResponse = await screener.demoCompleteScreening(appId, score, recommendation);
      const compReceipt = await compTx.wait();

      app.status = "Screened";
      app.screening = {
        appId,
        score,
        recommendation: recommendation as Recommendation,
        done: true,
        resultTxHash: (compReceipt?.hash ?? compTx.hash) as TxHash,
      };

      this.emit({
        kind: "ScreeningCompleted",
        appId,
        score,
        recommendation: recommendation as Recommendation,
        txHash: (compReceipt?.hash ?? compTx.hash) as TxHash,
        at: Date.now(),
      });
    } catch (e) {
      // If demoComplete not available (old deployment) or reverts, the UI will still show "Screening"
      // and the real platform callback (if configured) will eventually write the result.
      console.warn("demoCompleteScreening not available or failed; screening will stay in progress until platform callback or manual completion", e);
    }

    return app;
  }

  private _computeDemoScore(jobId: number, candidate: Address): number {
    // Simple deterministic score for demo (0-100), biased high like the old mock
    let h = 2166136261 >>> 0;
    const str = `${jobId}:${candidate}`;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const base = (h >>> 0) % 101;
    return Math.min(100, Math.round(base * 0.55 + 35));
  }

  async hasApplied(jobId: number, candidate: Address): Promise<Application | undefined> {
    // The contract has hasApplied[candidate][jobId] but it is internal mapping; we scan recent apps.
    // For simplicity we fetch the candidate's apps and find the one for the job.
    const apps = await this.listApplicationsByCandidate(candidate);
    return apps.find((a) => a.jobId === jobId);
  }

  async listApplicationsByCandidate(addr: Address): Promise<Application[]> {
    // No direct index. We walk backwards from appCount (small N on testnet/hackathon).
    const count: bigint = await this.candidateRegistry.appCount();
    const out: Application[] = [];
    for (let i = Number(count); i >= 1; i--) {
      try {
        const a = await this.candidateRegistry.getApplication(i);
        if (a.candidate.toLowerCase() === addr.toLowerCase()) {
          const screening = await this.getScreeningInternal(i);
          out.push(this.hydrateApplication(i, a, screening));
        }
      } catch {}
    }
    return out.sort((a, b) => b.submittedAt - a.submittedAt);
  }

  async listApplicationsByJob(jobId: number): Promise<Application[]> {
    let ids = this.appIndex.byJob.get(jobId);
    if (!ids || ids.length === 0) {
      // Fallback: scan (acceptable while appCount is small)
      const count: bigint = await this.candidateRegistry.appCount();
      ids = [];
      for (let i = 1; i <= Number(count); i++) {
        try {
          const a = await this.candidateRegistry.getApplication(i);
          if (Number(a.jobId) === jobId) {
            ids.push(i);
            // also repair index
            const arr = this.appIndex.byJob.get(jobId) ?? [];
            if (!arr.includes(i)) arr.push(i);
            this.appIndex.byJob.set(jobId, arr);
          }
        } catch {}
      }
    }

    const out: Application[] = [];
    for (const id of ids) {
      try {
        const a = await this.candidateRegistry.getApplication(id);
        const screening = await this.getScreeningInternal(id);
        out.push(this.hydrateApplication(id, a, screening));
      } catch {}
    }
    return out;
  }

  private hydrateApplication(id: number, onchain: any, screening?: { score: number; recommendation: Recommendation; done: boolean }): Application {
    const status = this.mapAppStatus(Number(onchain.status));
    return {
      id,
      jobId: Number(onchain.jobId),
      candidate: onchain.candidate as Address,
      status: screening?.done && status === "Pending" ? "Screened" : status,
      submittedAt: Date.now(),
      txHash: ("0x" + "0".repeat(64)) as TxHash, // would come from event logs in a fuller impl
      screening: screening
        ? {
            appId: id,
            score: screening.score,
            recommendation: screening.recommendation,
            done: screening.done,
          }
        : undefined,
    };
  }

  private async getScreeningInternal(appId: number): Promise<{ score: number; recommendation: Recommendation; done: boolean } | undefined> {
    try {
      const s = await (await this.getAgentScreener()).screenings(appId);
      if (!s || !s.done) return undefined;
      return {
        score: Number(s.score),
        recommendation: (s.recommendation || "interview") as Recommendation,
        done: !!s.done,
      };
    } catch {
      return undefined;
    }
  }

  async getScreening(appId: number): Promise<{ score: number; recommendation: Recommendation; done: boolean } | undefined> {
    return this.getScreeningInternal(appId);
  }

  async recordDecision(appId: number, accept: boolean): Promise<TxHash> {
    await this.ensureConnected();
    this.ensureAddressesReady();
    const screener = await this.getAgentScreener();
    const tx: TransactionResponse = await screener.recordDecision(appId, accept);
    const receipt = await tx.wait();
    const txHash = (receipt?.hash ?? tx.hash) as TxHash;

    this.emit({
      kind: "DecisionMade",
      appId,
      accepted: accept,
      txHash,
      at: Date.now(),
    });

    // Reputation is updated inside the contract via Leaderboard; we just bump version so UI re-reads.
    this.bump();
    return txHash;
  }

  // ------------- leaderboard -------------
  async topEmployers(n = 10): Promise<Profile[]> {
    try {
      const [addrs, scores] = await this.leaderboard.topEmployers(n);
      const out: Profile[] = [];
      for (let i = 0; i < addrs.length; i++) {
        const addr = addrs[i] as Address;
        const prof = (await this.getProfile(addr)) || {
          wallet: addr,
          handle: shortAddr(addr),
          role: "employer" as const,
          skills: "",
          experienceHash: "0x" + "0".repeat(64),
          reputation: Number(scores[i]),
          createdAt: Date.now(),
        };
        prof.reputation = Number(scores[i]);
        out.push(prof);
      }
      return out;
    } catch {
      return [];
    }
  }

  async topCandidates(n = 10): Promise<Profile[]> {
    try {
      const [addrs, scores] = await this.leaderboard.topCandidates(n);
      const out: Profile[] = [];
      for (let i = 0; i < addrs.length; i++) {
        const addr = addrs[i] as Address;
        const prof = (await this.getProfile(addr)) || {
          wallet: addr,
          handle: shortAddr(addr),
          role: "candidate" as const,
          skills: "",
          experienceHash: "0x" + "0".repeat(64),
          reputation: Number(scores[i]),
          createdAt: Date.now(),
        };
        prof.reputation = Number(scores[i]);
        out.push(prof);
      }
      return out;
    } catch {
      return [];
    }
  }

  // ------------- misc (for hooks that still read .events directly) -------------
  // The public surface the old mock exposed
  get events(): ChainEvent[] {
    return this._events.filter((e: any) => (e as any).kind !== "__data");
  }

  /** Called after async reads or background updates to trigger hook re-renders via tick + listeners
   *  without necessarily polluting the visible activity feed (marker is filtered).
   */
  notifyDataChange() {
    this.version++;
    const marker = { kind: "__data", at: Date.now() } as any;
    this._events.unshift(marker);
    if (this._events.length > 80) this._events.pop();
    this.listeners.forEach((l) => l(marker));
  }
}

// Singleton for live mode (created on demand by the barrel)
let liveInstance: RealChain | null = null;

export function getLiveChain(provider?: Provider): RealChain {
  if (!liveInstance) {
    liveInstance = new RealChain(provider);
  }
  return liveInstance;
}

export function resetLiveChain() {
  liveInstance = null;
}
