import hre from "hardhat";

async function main() {
  const jobRegistryAddr = "0x7EC4020C640A04AF93389AC5cFc3984CFDB9b2F2";
  const candidateRegistryAddr = "0xa75085Bc354259EAbDeE5aC32A42e9B87033a805";
  const agentScreenerAddr = "0x3f81215773EbA27A45aFaFEd8c2Ae933976Fcd02";
  const leaderboardAddr = "0x7690391b7f753E03B93F51dAc8c5Fe223E7D51B8";

  const candidateRegistry = await hre.ethers.getContractAt("CandidateRegistry", candidateRegistryAddr);
  const agentScreener = await hre.ethers.getContractAt("AgentScreener", agentScreenerAddr);
  const leaderboard = await hre.ethers.getContractAt("Leaderboard", leaderboardAddr);

  const screenerOnRegistry = await candidateRegistry.screener();
  const screenerOnLeaderboard = await leaderboard.screener();
  const screenerBalance = await hre.ethers.provider.getBalance(agentScreenerAddr);

  console.log(`CandidateRegistry screener set to: ${screenerOnRegistry}`);
  console.log(`Leaderboard screener set to: ${screenerOnLeaderboard}`);
  console.log(`AgentScreener contract balance: ${hre.ethers.formatEther(screenerBalance)} STT`);

  console.log("\nChecking events...");
  // Query ScreeningRequested events on AgentScreener
  const screeningFilter = agentScreener.filters.ScreeningRequested();
  const events = await agentScreener.queryFilter(screeningFilter, -100);
  console.log(`ScreeningRequested events in last 100 blocks: ${events.length}`);
  for (const event of events) {
    console.log(`- AppID: ${event.args?.appId.toString()}, RequestID: ${event.args?.requestId.toString()}`);
  }

  // Query ScreeningCompleted events
  const completedFilter = agentScreener.filters.ScreeningCompleted();
  const completedEvents = await agentScreener.queryFilter(completedFilter, -100);
  console.log(`ScreeningCompleted events in last 100 blocks: ${completedEvents.length}`);
  for (const event of completedEvents) {
    console.log(`- AppID: ${event.args?.appId.toString()}, Score: ${event.args?.score.toString()}`);
  }
}

main().catch(console.error);
