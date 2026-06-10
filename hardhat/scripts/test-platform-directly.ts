import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Deployer address: ${deployer.address}`);
  console.log(`Deployer balance: ${hre.ethers.formatEther(balance)} STT`);

  const platformAddr = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776";
  const abi = [
    "function getRequestDeposit() external view returns (uint256)",
    "function createRequest(uint256 agentId, address callbackAddress, bytes4 callbackSelector, bytes calldata payload) external payable returns (uint256 requestId)"
  ];

  const platform = await hre.ethers.getContractAt(abi, platformAddr);

  const baseDeposit = await platform.getRequestDeposit();
  console.log(`getRequestDeposit() returned: ${hre.ethers.formatEther(baseDeposit)} STT`);

  const agentId = BigInt("12847293847561029384");
  
  // Dummy payload for LLM inference (inferNumber method call)
  const prompt = "Hello, evaluate candidate on scale of 0 to 100. Return 42.";
  const system = "Return ONLY integer 42.";
  
  // Encode inferNumber(string,string,int256,int256,bool)
  const payload = hre.ethers.AbiCoder.defaultAbiCoder().encode(
    ["string", "string", "int256", "int256", "bool"],
    [prompt, system, 0n, 100n, false]
  );
  
  // Let's prepend the method selector for inferNumber
  // Function signature: inferNumber(string,string,int256,int256,bool)
  const selector = hre.ethers.id("inferNumber(string,string,int256,int256,bool)").substring(0, 10);
  const fullPayload = selector + payload.substring(2);

  const valuesToTry = [
    baseDeposit,                               // 0.03 STT
    hre.ethers.parseEther("0.24"),             // 0.03 + 3 * 0.07 = 0.24 STT
    hre.ethers.parseEther("0.10"),
    hre.ethers.parseEther("0.50")
  ];

  for (const val of valuesToTry) {
    console.log(`\nTrying createRequest with msg.value = ${hre.ethers.formatEther(val)} STT...`);
    try {
      // Send a dry-run call first to see if it reverts
      const dryRun = await platform.createRequest.staticCall(
        agentId,
        deployer.address,
        "0x00000000",
        fullPayload,
        { value: val }
      );
      console.log(`Dry run SUCCESS! Resulting Request ID: ${dryRun.toString()}`);
      
      // If dry-run succeeds, try sending the actual transaction
      const tx = await platform.createRequest(
        agentId,
        deployer.address,
        "0x00000000",
        fullPayload,
        { value: val }
      );
      console.log(`Transaction sent: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log(`Transaction MINED! Status: ${receipt?.status}`);
      break; // exit if we succeeded
    } catch (err: any) {
      console.log(`Dry run FAILED for value ${hre.ethers.formatEther(val)} STT`);
      console.log(`Error message: ${err.message}`);
      if (err.data) {
        console.log(`Raw error data: ${err.data}`);
      }
    }
  }
}

main().catch(console.error);
