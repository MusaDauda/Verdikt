import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const agentScreenerAddr = "0xB5F1B4fFB343af5C44b328434195988Ce2ba55d7";

  const agentScreener = await hre.ethers.getContractAt("AgentScreener", agentScreenerAddr);

  console.log("Sending recordDecision(4, true) on-chain with 5,000,000 gas limit...");
  try {
    const tx = await agentScreener.recordDecision(4n, true, { gasLimit: 5000000 });
    console.log(`Transaction sent: ${tx.hash}`);
    const receipt = await tx.wait();
    console.log(`Transaction mined! Status: ${receipt?.status}`);
  } catch (err: any) {
    console.error("Transaction failed!");
    console.error(err);
  }
}

main().catch(console.error);
