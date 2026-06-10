import { chain, newAddress } from "./mockChain";
import type { Address } from "./types";

const employers: { addr: Address; name: string; company: string }[] = [
  { addr: "0x7A11D6c3F1d3a23B4f8a4e5cB8D2F1029bE60017" as Address, name: "amir.lens", company: "Helix Labs" },
  { addr: "0xB42c1f7De8a4f6Fbd9C0bC4d7E5a1c3b9F801234" as Address, name: "patricia.eth", company: "Astra Protocol" },
  { addr: "0x4E1cD2a91F6b9c3D8e5A02b4D7c1F8e0a3C9bCDe" as Address, name: "veo.eth", company: "Mirror Forge" },
];

const candidates: { addr: Address; name: string; skills: string }[] = [
  { addr: "0xC0DEbABE000000000000000000000000DEADBEEF" as Address, name: "Riley Chen", skills: "Solidity, Foundry, MEV research, formal verification" },
  { addr: "0x1234567890aBCdef1234567890ABCdef12345678" as Address, name: "Mae Tanaka", skills: "TypeScript, viem/wagmi, Next.js, design systems" },
  { addr: "0xFADEFADEFADEFADEFADEFADEFADEFADEFADEFADE" as Address, name: "Jules Okafor", skills: "ZK, circom, Rust, cryptography research" },
  { addr: "0xA0A0A0A0A0A0A0A0A0A0A0A0A0A0A0A0A0A0A0A0" as Address, name: "Sam Blake", skills: "Smart contract security, audits, fuzzing" },
  { addr: "0xBE45F1c8aD721b3eF65d8C7A0F4dE9b1c2A3B4C5" as Address, name: "Indira Rao", skills: "Frontend, React, motion design, accessibility" },
];

export function seedDemoChain() {
  if (chain.listJobs().length > 0) return;

  for (const e of employers) {
    chain.upsertProfile({
      wallet: e.addr,
      handle: e.name,
      role: "employer",
      skills: e.company,
      experienceHash: "0x" + "0".repeat(64),
      reputation: 40 + Math.floor(Math.random() * 60),
    });
  }
  for (const c of candidates) {
    chain.upsertProfile({
      wallet: c.addr,
      handle: c.name,
      role: "candidate",
      skills: c.skills,
      experienceHash: "0x" + "1".repeat(64),
      reputation: 30 + Math.floor(Math.random() * 70),
    });
  }

  chain.postJob({
    employer: employers[0].addr,
    employerName: employers[0].company,
    title: "Senior Smart Contract Engineer",
    company: employers[0].company,
    location: "Remote · Global",
    requirements:
      "5+ years writing Solidity in production. Deep familiarity with Foundry. Has shipped a token, an AMM, or a lending market. Comfortable owning audit prep.",
    tokenBudget: 18000,
    screeningCriteria:
      "Prioritize: hands-on Foundry, shipped contracts on mainnet, ability to reason about gas + invariants. Penalize: tutorial-only experience.",
  });
  chain.postJob({
    employer: employers[1].addr,
    employerName: employers[1].company,
    title: "Protocol Frontend Lead",
    company: employers[1].company,
    location: "NYC · Hybrid",
    requirements:
      "Build the customer-facing surface of an L2 protocol. wagmi + viem fluency required. Bonus: design taste, motion sensibility.",
    tokenBudget: 14500,
    screeningCriteria:
      "Prioritize: live wagmi/viem apps, attention to micro-interactions, tx UX. Penalize: web2-only resumes without on-chain context.",
  });
  chain.postJob({
    employer: employers[2].addr,
    employerName: employers[2].company,
    title: "ZK Research Engineer",
    company: employers[2].company,
    location: "Remote · EU timezones",
    requirements:
      "Comfortable in circom or halo2, published or shipped a zk circuit. Reads recent papers. Cryptography background preferred.",
    tokenBudget: 22000,
    screeningCriteria:
      "Prioritize: shipped circuits, paper familiarity, Rust comfort. Penalize: theory-only without artifacts.",
  });
  chain.postJob({
    employer: employers[0].addr,
    employerName: employers[0].company,
    title: "Security Engineer — Audits",
    company: employers[0].company,
    location: "Remote",
    requirements:
      "Has led at least one external audit. Comfortable writing fuzz tests, finding reentrancy and access-control flaws.",
    tokenBudget: 16000,
    screeningCriteria: "Prioritize: published audit reports, CTF wins. Penalize: defensive-only background.",
  });
}

/** Default mock wallet identities for the connect dropdown. */
export const demoWallets: { addr: Address; label: string; role: "employer" | "candidate" }[] = [
  { addr: candidates[0].addr, label: "Riley · candidate", role: "candidate" },
  { addr: candidates[1].addr, label: "Mae · candidate", role: "candidate" },
  { addr: employers[0].addr, label: "amir.lens · employer", role: "employer" },
  { addr: employers[1].addr, label: "patricia.eth · employer", role: "employer" },
];
