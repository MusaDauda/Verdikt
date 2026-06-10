import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";
import * as path from "path";

// Load .env from workspace root
dotenv.config({ path: "../.env" });

let DEPLOYER_KEY = process.env.DEPLOYER_PRIVATE_KEY || "0".repeat(64);
if (DEPLOYER_KEY && !DEPLOYER_KEY.startsWith("0x")) {
  DEPLOYER_KEY = "0x" + DEPLOYER_KEY;
}

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: true,
    },
  },
  networks: {
    somnia: {
      url: "https://dream-rpc.somnia.network",
      chainId: 50312,
      accounts: [DEPLOYER_KEY],
    },
  },
};

export default config;
