import hre from "hardhat";

async function main() {
  const platformAddr = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776";
  const abi = [
    "function getRequestDeposit() external view returns (uint256)",
    "function getAdvancedRequestDeposit(uint256 subcommitteeSize) external view returns (uint256)"
  ];

  const platform = await hre.ethers.getContractAt(abi, platformAddr);

  try {
    const deposit = await platform.getRequestDeposit();
    console.log(`getRequestDeposit() returned: ${hre.ethers.formatEther(deposit)} STT`);
  } catch (err: any) {
    console.error(`getRequestDeposit() failed: ${err.message || err}`);
  }

  try {
    const advDeposit = await platform.getAdvancedRequestDeposit(3);
    console.log(`getAdvancedRequestDeposit(3) returned: ${hre.ethers.formatEther(advDeposit)} STT`);
  } catch (err: any) {
    console.error(`getAdvancedRequestDeposit(3) failed: ${err.message || err}`);
  }
}

main().catch(console.error);
