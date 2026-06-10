import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const debugScreenerAddr = "0x744f08123FEA3266e52d926014Fb3d630Dc6eF2B";

  const debugScreener = await hre.ethers.getContractAt("DebugAgentScreener", debugScreenerAddr);

  // Encode call to requestScreening(2)
  const data = debugScreener.interface.encodeFunctionData("requestScreening", [2]);

  console.log("Sending eth_call to debug contract...");
  try {
    const totalDeposit = hre.ethers.parseEther("0.24"); // 0.03 + 0.21
    const result = await hre.ethers.provider.call({
      from: deployer.address,
      to: debugScreenerAddr,
      data: data,
      value: totalDeposit,
      gasLimit: 500000
    });
    console.log(`Raw Result: ${result}`);
  } catch (err: any) {
    console.error("eth_call failed!");
    if (err.data) {
      console.log(`Raw Revert Data: ${err.data}`);
    } else {
      console.log(err);
    }
  }
}

main().catch(console.error);
