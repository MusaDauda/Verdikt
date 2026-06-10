import hre from "hardhat";

async function main() {
  console.log("Starting End-to-End Fallback Script...");

  const [signer] = await hre.ethers.getSigners();
  console.log(`Using account: ${signer.address}`);

  // After running the deploy-screener.ts (which now does full fresh deploy), paste the 4 addresses here:
  // (or hardcode them temporarily for your demo run)
  const jobRegistryAddr = "0x9De154dBcE20fdC5b82445607B3847B697DE8609";
  const candidateRegistryAddr = "0x82BfA4EDc88773F22CE68212A56737d85F10FB30";
  const agentScreenerAddr = "0x037eAC521f42aac58669c062b7578E00acf11641";

  const jobRegistry = await hre.ethers.getContractAt("JobRegistry", jobRegistryAddr);
  const candidateRegistry = await hre.ethers.getContractAt("CandidateRegistry", candidateRegistryAddr);
  const agentScreener = await hre.ethers.getContractAt("AgentScreener", agentScreenerAddr);

  // 1. Post a Job
  console.log("\n1. Posting a job...");
  let tx = await jobRegistry.postJob(
    "Senior React Developer",
    "Acme Labs",
    "Remote",
    "Must have 5+ years of React experience and understand Web3",
    hre.ethers.parseEther("0"),
    "Must have 5+ years of React experience and understand Web3"
  );
  await tx.wait();
  
  // Find the jobId from the jobCount
  const jobCount = await jobRegistry.jobCount();
  const jobId = jobCount;
  console.log(`✅ Job posted successfully! Job ID: ${jobId}`);

  // 2. Create Profile (if not exists)
  console.log("\n2. Checking Profile...");
  const profile = await candidateRegistry.getProfile(signer.address);
  if (!profile.exists) {
    console.log("Profile doesn't exist, creating one...");
    tx = await candidateRegistry.createProfile(
      "demo.user",
      "React, Next.js, Web3, Solidity",
      hre.ethers.keccak256(hre.ethers.toUtf8Bytes("3 years as a frontend lead at a Web3 startup"))
    );
    await tx.wait();
    console.log("✅ Profile created!");
  } else {
    console.log("✅ Profile already exists.");
  }

  // 3. Apply to Job
  console.log("\n3. Applying to Job...");
  const hasApplied = await candidateRegistry.hasApplied(signer.address, jobId);
  let appId;
  if (!hasApplied) {
    tx = await candidateRegistry.applyToJob(jobId);
    const receipt = await tx.wait();
    console.log(`✅ Applied to job successfully in tx: ${receipt.hash}`);
    
    appId = await candidateRegistry.appCount();
    console.log(`Application ID: ${appId}`);
  } else {
    console.log("⚠️ Already applied to this job. Finding application ID...");
    appId = await candidateRegistry.appCount();
    console.log(`Assuming Application ID: ${appId}`);
  }

  // 4. Demo complete screening instantly (for reliable demo, bypasses external platform/LLM wait)
  console.log("\n4. Demo-completing screening for instant score (using demoCompleteScreening)...");
  const demoScore = 82;
  const demoRec = "strong_hire";
  tx = await agentScreener.demoCompleteScreening(appId, demoScore, demoRec);
  await tx.wait();
  console.log(`✅ Demo screening completed! Score: ${demoScore}, Recommendation: ${demoRec}`);

  let screening = await agentScreener.screenings(appId);
  console.log(`- Score: ${screening.score}`);
  console.log(`- Recommendation: ${screening.recommendation}`);

  // 5. Final Status
  const app = await candidateRegistry.getApplication(appId);
  const statusMap = ["Pending", "Screening", "Screened", "Accepted", "Rejected"];
  const statusString = statusMap[app.status] || "Unknown";
  console.log(`\nFinal Application Status: ${statusString}`);
  
  console.log("\n🎉 End-to-End Fallback Script Completed! (Demo mode - full on-chain flow)");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
