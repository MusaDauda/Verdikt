/**
 * VERDIKT chain configuration.
 * Single source of truth for network, RPC, deployed contract addresses (Somnia testnet),
 * and explorer. These come from the Hardhat deployment (hardhat/scripts/deploy-*.ts).
 */

export const CHAIN_ID = 50312;
export const CHAIN_NAME = "Somnia Testnet";
export const NATIVE_TOKEN = "STT";

export const RPC_URL = "https://dream-rpc.somnia.network";

// Explorer used by ExplorerLink and tx toasts
export const EXPLORER_BASE = "https://shannon-explorer.somnia.network";

// Somnia Agents platform (IAgentRequester) — used inside AgentScreener for LLM inference
export const PLATFORM_ADDRESS = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776";

// Core protocol contracts deployed on Somnia Testnet.
// Deployed with: npx hardhat run scripts/deploy-screener.ts --network somnia
// (Full stack: JobRegistry + CandidateRegistry + Leaderboard + AgentScreener + links + 0.5 STT funding)
//
// Demo data was seeded via scripts/e2e-fallback.ts (Job #1 + profile + screened App #1 using demoCompleteScreening).
//
// To redeploy fresh:
//   cd hardhat
//   npx hardhat run scripts/deploy-screener.ts --network somnia
//   Then paste the 4 printed addresses below and (optionally) re-run e2e-fallback.ts.
export interface ContractAddresses {
  jobRegistry: string;
  candidateRegistry: string;
  leaderboard: string;
  agentScreener: string;
}

export const ADDRESSES: ContractAddresses = {
  jobRegistry: "0x9De154dBcE20fdC5b82445607B3847B697DE8609",
  candidateRegistry: "0x82BfA4EDc88773F22CE68212A56737d85F10FB30",
  leaderboard: "0xa7094309c73B38Ce605BfC72AB23d5d679DcEbA5",
  // AgentScreener is also linked on-chain via CandidateRegistry.setScreener()
  // (realChain.ts resolves it dynamically via candidateRegistry.screener() when possible)
  agentScreener: "0x037eAC521f42aac58669c062b7578E00acf11641",
};

export function isPlaceholderAddress(addr: string | undefined | null): boolean {
  if (!addr) return true;
  const a = addr.toLowerCase();
  return a.includes("paste") || a === "0x" || a.length < 42 || a === "0x0000000000000000000000000000000000000000";
}

export const ADDRESSES_READY = !(
  isPlaceholderAddress(ADDRESSES.jobRegistry) ||
  isPlaceholderAddress(ADDRESSES.candidateRegistry) ||
  isPlaceholderAddress(ADDRESSES.leaderboard) ||
  isPlaceholderAddress(ADDRESSES.agentScreener)
);

// LLM agent used for scoring (Qwen3-30B via inferNumber)
export const LLM_AGENT_ID = 12847293847561029384n;

// Rough cost per screening (for UI hints only — real deposit read from platform at request time)
export const SCREENING_COST_HINT = "0.21–0.24 STT";

// Helper to build explorer tx URL (used by components that already reference this pattern)
export function getExplorerTxUrl(txHash: string): string {
  return `${EXPLORER_BASE}/tx/${txHash}`;
}

// Optional: local Hardhat dev network (user can switch addresses at runtime later)
export const LOCAL_RPC = "http://127.0.0.1:8545";
export const LOCAL_CHAIN_ID = 31337;
