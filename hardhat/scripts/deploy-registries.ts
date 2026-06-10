import hre from "hardhat";

async function main() {
  console.log("Starting deployment of Verdikt Phase 1 registries...");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deploying contracts with the account: ${deployer.address}`);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Account balance: ${hre.ethers.formatEther(balance)} ETH`);

  // 1. Deploy JobRegistry
  console.log("Deploying JobRegistry...");
  const JobRegistryFactory = await hre.ethers.getContractFactory("JobRegistry");
  const jobRegistry = await JobRegistryFactory.deploy();
  await jobRegistry.waitForDeployment();
  const jobRegistryAddr = await jobRegistry.getAddress();
  console.log(`JobRegistry deployed to: ${jobRegistryAddr}`);

  // 2. Deploy CandidateRegistry
  console.log("Deploying CandidateRegistry...");
  const CandidateRegistryFactory = await hre.ethers.getContractFactory("CandidateRegistry");
  const candidateRegistry = await CandidateRegistryFactory.deploy(jobRegistryAddr);
  await candidateRegistry.waitForDeployment();
  const candidateRegistryAddr = await candidateRegistry.getAddress();
  console.log(`CandidateRegistry deployed to: ${candidateRegistryAddr}`);

  // 3. Deploy Leaderboard
  console.log("Deploying Leaderboard...");
  const LeaderboardFactory = await hre.ethers.getContractFactory("Leaderboard");
  const leaderboard = await LeaderboardFactory.deploy();
  await leaderboard.waitForDeployment();
  const leaderboardAddr = await leaderboard.getAddress();
  console.log(`Leaderboard deployed to: ${leaderboardAddr}`);

  console.log("Deployment finished successfully!");
  console.log("--------------------------------------");
  console.log(`JobRegistry: ${jobRegistryAddr}`);
  console.log(`CandidateRegistry: ${candidateRegistryAddr}`);
  console.log(`Leaderboard: ${leaderboardAddr}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
