import hre from "hardhat";

async function main() {
  const platformAddr = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776";
  const platform = await hre.ethers.getContractAt("IAgentRequester", platformAddr);

  console.log("Checking if requests exist on-chain...");
  try {
    const hasReq4 = await platform.hasRequest(5897240n);
    console.log(`hasRequest(5897240) [App 4]: ${hasReq4}`);
    const hasReqWallet = await platform.hasRequest(5897236n);
    console.log(`hasRequest(5897236) [Wallet Test]: ${hasReqWallet}`);
  } catch (err: any) {
    console.error(`hasRequest call failed: ${err.message}`);
  }

  console.log("\nQuerying platform events from the last 500 blocks...");
  
  // We can query the platform events directly
  try {
    const createdFilter = platform.filters.RequestCreated();
    const createdEvents = await platform.queryFilter(createdFilter, -500);
    console.log(`Found ${createdEvents.length} RequestCreated events in last 500 blocks:`);
    for (const event of createdEvents) {
      if (event.args) {
        console.log(`- Request ID: ${event.args.requestId.toString()}, Agent ID: ${event.args.agentId.toString()}, perAgentBudget: ${hre.ethers.formatEther(event.args.perAgentBudget)} STT`);
      }
    }
  } catch (err: any) {
    console.error(`Failed to query RequestCreated events: ${err.message}`);
  }

  try {
    const finalizedFilter = platform.filters.RequestFinalized();
    const finalizedEvents = await platform.queryFilter(finalizedFilter, -500);
    console.log(`\nFound ${finalizedEvents.length} RequestFinalized events in last 500 blocks:`);
    for (const event of finalizedEvents) {
      if (event.args) {
        console.log(`- Request ID: ${event.args.requestId.toString()}, Status: ${event.args.status.toString()} (2=Success, 3=Failed, 4=TimedOut)`);
      }
    }
  } catch (err: any) {
    console.error(`Failed to query RequestFinalized events: ${err.message}`);
  }

  try {
    const payFilter = platform.filters.SubcommitteePaid();
    const payEvents = await platform.queryFilter(payFilter, -500);
    console.log(`\nFound ${payEvents.length} SubcommitteePaid events in last 500 blocks:`);
    for (const event of payEvents) {
      if (event.args) {
        console.log(`- Request ID: ${event.args.requestId.toString()}, Total Paid: ${hre.ethers.formatEther(event.args.totalPaid)} STT`);
      }
    }
  } catch (err: any) {
    console.error(`Failed to query SubcommitteePaid events: ${err.message}`);
  }
}

main().catch(console.error);
