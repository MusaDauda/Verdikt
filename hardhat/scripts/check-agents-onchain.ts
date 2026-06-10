import hre from "hardhat";

async function main() {
  const registryAddr = "0x08D1Fc808f1983d2Ea7B63a28ECD4d8C885Cd02A";
  
  // We can query the agent by calling the getAgent function
  // Let's guess the getAgent signature or search for verified contract functions.
  // Standard AgentRegistry interface usually has:
  // getAgent(uint256 agentId) external view returns (address owner, string memory name, string memory desc, string memory metadata, bool active)
  // or a similar struct return.
  
  const abi = [
    "function getAgent(uint256 agentId) external view returns (address, string, string, string, bool)",
    "function agents(uint256) external view returns (address owner, string name, string description, string metadata, bool active)"
  ];

  const registry = await hre.ethers.getContractAt(abi, registryAddr);
  const agentId = BigInt("12847293847561029384");

  console.log(`Querying AgentRegistry at ${registryAddr} for Agent ID ${agentId.toString()}...`);

  try {
    const agent = await registry.getAgent(agentId);
    console.log("getAgent succeeded:");
    console.log(agent);
  } catch (err: any) {
    console.error(`getAgent failed: ${err.message || err}`);
  }

  try {
    const agent = await registry.agents(agentId);
    console.log("agents mapping succeeded:");
    console.log(agent);
  } catch (err: any) {
    console.error(`agents mapping failed: ${err.message || err}`);
  }
}

main().catch(console.error);
