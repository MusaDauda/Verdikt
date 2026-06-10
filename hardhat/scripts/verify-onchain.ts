import hre from "hardhat";

async function main() {
  const provider = hre.ethers.provider;
  const network = await provider.getNetwork();
  console.log(`Connected to network: Name: ${network.name}, Chain ID: ${network.chainId}`);

  const addresses = [
    "0x7EC4020C640A04AF93389AC5cFc3984CFDB9b2F2", // JobRegistry
    "0xa75085Bc354259EAbDeE5aC32A42e9B87033a805", // CandidateRegistry
    "0x7690391b7f753E03B93F51dAc8c5Fe223E7D51B8", // Leaderboard
  ];

  for (const addr of addresses) {
    const code = await provider.getCode(addr);
    console.log(`Address: ${addr}`);
    console.log(`Code length: ${code.length}`);
    if (code !== "0x") {
      console.log("-> Contract exists on-chain!");
    } else {
      console.log("-> No contract code found (0x)");
    }
  }
}

main().catch(console.error);
