# VERDIKT

**On-chain AI hiring. Verifiable candidate screening powered by Somnia agents.**

VERDIKT is a decentralized hiring platform where every job application is evaluated by AI agents that run **on-chain**. Employers post jobs with explicit requirements and screening criteria. Candidates apply. An on-chain agent (via Somnia's agent infrastructure) produces a transparent 0–100 score + recommendation that is permanently written to the blockchain.

No black-box ATS. No silent rejections. Every decision and score is verifiable by anyone.

- Employers post jobs (title, company, location, requirements, screening criteria)
- Candidates create a profile (handle + skills + experience hash) and apply with one click
- Screening is performed by on-chain LLM agents (or instant `demoCompleteScreening` for reliable demos)
- Final accept/reject decisions are recorded on-chain and update public leaderboards + reputation
- Everything is queryable and provable via transaction receipts and events

**Live on Somnia Testnet** (Chain ID: `50312`).

---

## Live Contract Addresses (Somnia Testnet)

These addresses are the single source of truth in `src/app/chain/config.ts`.

| Contract            | Address                                      |
|---------------------|----------------------------------------------|
| JobRegistry         | `0x9De154dBcE20fdC5b82445607B3847B697DE8609` |
| CandidateRegistry   | `0x82BfA4EDc88773F22CE68212A56737d85F10FB30` |
| Leaderboard         | `0xa7094309c73B38Ce605BfC72AB23d5d679DcEbA5` |
| AgentScreener       | `0x037eAC521f42aac58669c062b7578E00acf11641` |
| Somnia Platform     | `0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776` |

> Demo data (Job #1 + profile + screened application) was seeded using the e2e fallback script.

---

## Tech Stack

**Frontend**
- Vite + React 18 + TypeScript
- Tailwind CSS 4 + shadcn/ui components + motion
- ethers v6 (live on-chain adapter)
- Custom chain abstraction (live ↔ mock switchable at runtime)

**Smart Contracts**
- Hardhat + Solidity 0.8.24
- Contracts: `JobRegistry`, `CandidateRegistry`, `Leaderboard`, `AgentScreener`
- Deployed to Somnia testnet via `hardhat/scripts/deploy-screener.ts`

**Key Features**
- Real injected wallets perform actual on-chain transactions in "live" mode
- Fast mock mode for pure UI exploration (no wallet required)
- `demoCompleteScreening` helper for reliable, instant demo screenings (bypasses external agent latency)

---

## Getting Started

### 1. Install dependencies (root)

```bash
npm install
# or pnpm install
```

### 2. Run the frontend

```bash
npm run dev
```

Open http://localhost:5173 (or the port Vite reports).

- Use **"Connect real wallet"** + switch to Somnia testnet for full on-chain experience.
- The colored demo wallet buttons use the fast in-memory mock chain.

### 3. Hardhat / Smart Contracts

```bash
cd hardhat
npm install
```

**Available scripts / commands** (run from inside `hardhat/`):

```bash
# Deploy the full protocol (JobRegistry + CandidateRegistry + Leaderboard + AgentScreener + linking + funding)
npx hardhat run scripts/deploy-screener.ts --network somnia

# Seed demo data (post a job, create profile, apply, instant screening)
npx hardhat run scripts/e2e-fallback.ts --network somnia
```

The deployer private key must be provided via environment variable (see below).

---

## Environment & Secrets

**Never commit private keys or `.env` files.**

This repository uses a strict `.gitignore` that excludes:

- All `.env*` files (root and inside `hardhat/`)
- `node_modules/`, `dist/`, Hardhat build artifacts (`artifacts/`, `cache/`, `typechain-types/`)
- Design / agentic documentation (`guidelines/`, `plans/`, `src/imports/`)

### Required for contract deployment / on-chain writes

Create a `.env` file **inside the `hardhat/` folder** (it is ignored by git):

```env
DEPLOYER_PRIVATE_KEY=your_private_key_here
```

The root `.env` (if needed by other tools) is also ignored.

> The current live deployment was performed with a funded testnet account on Somnia. You will need your own funded account (STT) for new deployments or to act as employer on existing contracts.

---

## What Is (Intentionally) Not in This Repository

This repo is intentionally limited to **application code only**:

- `src/` — The complete React frontend (except design notes)
- `hardhat/` — Contracts, deployment scripts, Hardhat config, tests
- `public/`, `vite.config.ts`, root `package.json`, etc.

The following are **excluded** via `.gitignore` and are not part of the committed codebase:

- `guidelines/`
- `plans/`
- `src/imports/` (detailed architecture, UI, and build notes)
- `ATTRIBUTIONS.md`, `default_shadcn_theme.css`
- All generated build artifacts and dependencies
- Any `.env` files or private keys

This keeps the git history clean and focused on the product.

---

## Project Structure (Code)

```
.
├── src/
│   ├── app/
│   │   ├── chain/           # Live + mock chain adapters + config (addresses live here)
│   │   ├── components/      # UI components (shadcn + custom)
│   │   ├── screens/         # All major views (JobBoard, PostJob, Leaderboard, etc.)
│   │   └── ...
│   └── main.tsx
├── hardhat/
│   ├── contracts/           # Solidity source (JobRegistry, CandidateRegistry, etc.)
│   ├── scripts/             # deploy-screener.ts, e2e-fallback.ts, debug scripts
│   ├── hardhat.config.ts
│   └── ...
├── public/
├── package.json             # Frontend (Vite)
├── vite.config.ts
└── README.md
```

---

## Deploying Fresh Contracts

1. Fund a wallet on Somnia testnet.
2. `cd hardhat && npm install`
3. Create `hardhat/.env` with your `DEPLOYER_PRIVATE_KEY`
4. `npx hardhat run scripts/deploy-screener.ts --network somnia`
5. Copy the four printed addresses into `src/app/chain/config.ts`
6. (Optional) Run the e2e seed script to have demo data immediately.

See `hardhat/scripts/deploy-screener.ts` and `hardhat/scripts/e2e-fallback.ts` for details.

---

## License

MIT

---

Built for the Somnia Agentathon (2026). Every score and decision you see can be a real, verifiable on-chain transaction.