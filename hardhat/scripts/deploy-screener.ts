import hre from "hardhat";

async function main() {
  console.log("Starting FULL fresh deployment for VERDIKT demo...");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deploying with account: ${deployer.address}`);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Balance: ${hre.ethers.formatEther(balance)} ETH`);

  const platformAddr = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776"; // Somnia agent platform

  // 1. Deploy JobRegistry (updated with title/company/location support)
  console.log("\n1. Deploying JobRegistry...");
  const JobRegistryFactory = await hre.ethers.getContractFactory("JobRegistry");
  const jobRegistry = await JobRegistryFactory.deploy();
  await jobRegistry.waitForDeployment();
  const jobRegistryAddr = await jobRegistry.getAddress();
  console.log(`JobRegistry: ${jobRegistryAddr}`);

  // 2. Deploy CandidateRegistry (updated with handle in profile)
  console.log("\n2. Deploying CandidateRegistry...");
  const CandidateRegistryFactory = await hre.ethers.getContractFactory("CandidateRegistry");
  const candidateRegistry = await CandidateRegistryFactory.deploy(jobRegistryAddr);
  await candidateRegistry.waitForDeployment();
  const candidateRegistryAddr = await candidateRegistry.getAddress();
  console.log(`CandidateRegistry: ${candidateRegistryAddr}`);

  // 3. Deploy Leaderboard
  console.log("\n3. Deploying Leaderboard...");
  const LeaderboardFactory = await hre.ethers.getContractFactory("Leaderboard");
  const leaderboard = await LeaderboardFactory.deploy();
  await leaderboard.waitForDeployment();
  const leaderboardAddr = await leaderboard.getAddress();
  console.log(`Leaderboard: ${leaderboardAddr}`);

  // 4. Deploy AgentScreener (with demoCompleteScreening for full frontend demo)
  console.log("\n4. Deploying AgentScreener...");
  const AgentScreenerFactory = await hre.ethers.getContractFactory("AgentScreener");
  const agentScreener = await AgentScreenerFactory.deploy(
    platformAddr,
    jobRegistryAddr,
    candidateRegistryAddr,
    leaderboardAddr
  );
  await agentScreener.waitForDeployment();
  const screenerAddr = await agentScreener.getAddress();
  console.log(`AgentScreener: ${screenerAddr}`);

  // 5. Link CandidateRegistry -> AgentScreener
  console.log("\n5. Linking CandidateRegistry to AgentScreener...");
  let tx = await candidateRegistry.setScreener(screenerAddr);
  await tx.wait();
  console.log("CandidateRegistry linked!");

  // 6. Link Leaderboard -> AgentScreener
  console.log("\n6. Linking Leaderboard to AgentScreener...");
  tx = await leaderboard.setScreener(screenerAddr);
  await tx.wait();
  console.log("Leaderboard linked!");

  // 7. Fund AgentScreener with STT for screening fees (platform + demo)
  console.log("\n7. Funding AgentScreener with 0.5 STT...");
  tx = await deployer.sendTransaction({
    to: screenerAddr,
    value: hre.ethers.parseEther("0.5"),
  });
  await tx.wait();
  console.log("AgentScreener funded!");

  console.log("\n=========================================");
  console.log("✅ FULL DEPLOYMENT COMPLETE FOR DEMO");
  console.log("=========================================");
  console.log(`JobRegistry: ${jobRegistryAddr}`);
  console.log(`CandidateRegistry: ${candidateRegistryAddr}`);
  console.log(`Leaderboard: ${leaderboardAddr}`);
  console.log(`AgentScreener: ${screenerAddr}`);
  console.log("\nUpdate these in src/app/chain/config.ts ADDRESSES");
  console.log("Then run the e2e-fallback script to seed demo data.");
  console.log("=========================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
