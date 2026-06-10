import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const agentScreenerAddr = "0xB5F1B4fFB343af5C44b328434195988Ce2ba55d7";

  const agentScreener = await hre.ethers.getContractAt("AgentScreener", agentScreenerAddr);

  console.log("Simulating recordDecision(4, true)...");
  try {
    const data = agentScreener.interface.encodeFunctionData("recordDecision", [4n, true]);
    const result = await hre.ethers.provider.call({
      from: deployer.address,
      to: agentScreenerAddr,
      data: data,
      gasLimit: 5000000
    });
    console.log(`Raw Result: ${result}`);
  } catch (err: any) {
    console.error("Simulation failed!");
    if (err.data) {
      console.log(`Raw Revert Data: ${err.data}`);
    } else {
      console.log(err.message || err);
    }
  }
}

main().catch(console.error);
