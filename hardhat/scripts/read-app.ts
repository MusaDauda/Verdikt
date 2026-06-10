import hre from "hardhat";

async function main() {
  // Use fresh addresses from deploy-screener.ts output
  const jobRegistryAddr = "0xPASTE_JOB_HERE";
  const candidateRegistryAddr = "0xPASTE_CANDIDATE_HERE";

  const jobRegistry = await hre.ethers.getContractAt("JobRegistry", jobRegistryAddr);
  const candidateRegistry = await hre.ethers.getContractAt("CandidateRegistry", candidateRegistryAddr);

  console.log("Reading from CandidateRegistry...");
  try {
    const app = await candidateRegistry.getApplication(2);
    console.log("Application 2 exists:");
    console.log(`- Job ID: ${app.jobId.toString()}`);
    console.log(`- Candidate: ${app.candidate}`);
    console.log(`- Status: ${app.status.toString()}`);

    const job = await jobRegistry.getJob(app.jobId);
    console.log("Job exists:");
    console.log(`- Employer: ${job.employer}`);
    console.log(`- Requirements: ${job.requirements}`);
    console.log(`- Screening Criteria: ${job.screeningCriteria}`);

    const profile = await candidateRegistry.getProfile(app.candidate);
    console.log("Profile exists:");
    console.log(`- Skills: ${profile.skills}`);
    console.log(`- Exists: ${profile.exists}`);
  } catch (err: any) {
    console.error("Failed to read registry data!");
    console.error(err.message || err);
  }
}

main().catch(console.error);
