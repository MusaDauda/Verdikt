export type Address = `0x${string}`;
export type TxHash = `0x${string}`;

export type JobStatus = "Open" | "Closed";
export type AppStatus = "Pending" | "Screening" | "Screened" | "Accepted" | "Rejected";
export type Recommendation = "reject" | "interview" | "strong_hire";
export type Role = "employer" | "candidate";

export interface Job {
  id: number;
  employer: Address;
  employerName: string;
  title: string;
  company: string;
  location: string;
  requirements: string;
  tokenBudget: number;
  screeningCriteria: string;
  status: JobStatus;
  postedAt: number;
  txHash: TxHash;
}

export interface Profile {
  wallet: Address;
  handle: string;
  role: Role;
  skills: string;
  experienceHash: string;
  reputation: number;
  createdAt: number;
}

export interface Screening {
  appId: number;
  score: number;
  recommendation: Recommendation;
  done: boolean;
  requestTxHash?: TxHash;
  resultTxHash?: TxHash;
}

export interface Application {
  id: number;
  jobId: number;
  candidate: Address;
  status: AppStatus;
  submittedAt: number;
  txHash: TxHash;
  screening?: Screening;
}

export type ChainEvent =
  | { kind: "JobPosted"; jobId: number; employer: Address; txHash: TxHash; at: number }
  | { kind: "ProfileCreated"; candidate: Address; at: number }
  | { kind: "ApplicationSubmitted"; appId: number; jobId: number; candidate: Address; txHash: TxHash; at: number }
  | { kind: "ScreeningRequested"; appId: number; txHash: TxHash; at: number }
  | { kind: "ScreeningCompleted"; appId: number; score: number; recommendation: Recommendation; txHash: TxHash; at: number }
  | { kind: "DecisionMade"; appId: number; accepted: boolean; txHash: TxHash; at: number }
  | { kind: "ReputationUpdated"; account: Address; newScore: number; at: number };

export type TxState =
  | { phase: "idle" }
  | { phase: "pending"; label: string }
  | { phase: "success"; label: string; txHash: TxHash }
  | { phase: "error"; label: string; message: string };
