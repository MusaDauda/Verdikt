import hre from "hardhat";

async function main() {
  const txHash = "0xe2e5db02cc23199ca993305d2a21724d2ff79f0fac4fbf8746bd29524f886e5f";
  console.log(`Fetching transaction receipt for: ${txHash}...`);

  const receipt = await hre.ethers.provider.getTransactionReceipt(txHash);
  if (!receipt) {
    console.log("Transaction receipt not found!");
    return;
  }

  const agentScreenerAddr = "0xB5F1B4fFB343af5C44b328434195988Ce2ba55d7";
  const platformAddr = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776";

  const agentScreener = await hre.ethers.getContractAt("AgentScreener", agentScreenerAddr);
  const platform = await hre.ethers.getContractAt("IAgentRequester", platformAddr);

  // Parse logs using AgentScreener interface
  let requestId: bigint | undefined;
  let appId: bigint | undefined;

  for (const log of receipt.logs) {
    try {
      const parsed = agentScreener.interface.parseLog(log);
      if (parsed && parsed.name === "ScreeningRequested") {
        appId = parsed.args.appId;
        requestId = parsed.args.requestId;
        console.log(`Found ScreeningRequested event! App ID: ${appId.toString()}, Request ID: ${requestId.toString()}`);
        break;
      }
    } catch {
      // Ignored: not an AgentScreener log or different event
    }
  }

  if (requestId === undefined) {
    console.log("Could not find ScreeningRequested event in the transaction logs.");
    return;
  }

  console.log(`Querying platform.getRequest for Request ID: ${requestId.toString()}...`);
  try {
    const request = await platform.getRequest(requestId);
    console.log("\n=================== REQUEST DETAILS ===================");
    console.log(`ID: ${request.id.toString()}`);
    console.log(`Requester: ${request.requester}`);
    console.log(`Callback Address: ${request.callbackAddress}`);
    console.log(`Callback Selector: ${request.callbackSelector}`);
    console.log(`Subcommittee Size: ${request.subcommittee.length.toString()}`);
    console.log(`Subcommittee Members: ${request.subcommittee.join(", ")}`);
    console.log(`Response Count: ${request.responseCount.toString()}`);
    console.log(`Failure Count: ${request.failureCount.toString()}`);
    console.log(`Status: ${request.status.toString()} (0=None, 1=Pending, 2=Success, 3=Failed, 4=TimedOut)`);
    console.log(`Remaining Budget: ${hre.ethers.formatEther(request.remainingBudget)} STT`);
    console.log(`Per Agent Budget: ${hre.ethers.formatEther(request.perAgentBudget)} STT`);
    
    console.log("\nResponses:");
    for (let i = 0; i < request.responses.length; i++) {
      const resp = request.responses[i];
      console.log(`Response ${i+1}:`);
      console.log(`  Validator: ${resp.validator}`);
      console.log(`  Status: ${resp.status.toString()} (0=None, 1=Pending, 2=Success, 3=Failed, 4=TimedOut)`);
      console.log(`  Execution Cost: ${hre.ethers.formatEther(resp.executionCost)} STT`);
      try {
        const decodedResult = hre.ethers.AbiCoder.defaultAbiCoder().decode(["int256"], resp.result);
        console.log(`  Decoded Result: ${decodedResult[0].toString()}`);
      } catch {
        console.log(`  Raw Result (could not decode as int256): ${resp.result}`);
      }
    }
    console.log("======================================================");
  } catch (err: any) {
    console.error(`Failed to get request details: ${err.message || err}`);
  }
}

main().catch(console.error);
