import hre from "hardhat";

const debugContractSrc = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./interfaces/IAgentRequester.sol";
import "./interfaces/ILLMAgent.sol";
import "./JobRegistry.sol";
import "./CandidateRegistry.sol";
import "./Leaderboard.sol";

contract DebugAgentScreener {
  IAgentRequester public immutable platform;
  JobRegistry public immutable jobRegistry;
  CandidateRegistry public immutable candidateRegistry;
  Leaderboard public immutable leaderboard;

  uint256 public constant LLM_AGENT_ID = 12847293847561029384;

  constructor(
    address _platform,
    address _jobRegistry,
    address _candidateRegistry,
    address _leaderboard
  ) {
    platform = IAgentRequester(_platform);
    jobRegistry = JobRegistry(_jobRegistry);
    candidateRegistry = CandidateRegistry(_candidateRegistry);
    leaderboard = Leaderboard(_leaderboard);
  }

  function requestScreening(uint256 appId) external payable returns (uint256 requestId) {
    CandidateRegistry.Application memory app = candidateRegistry.getApplication(appId);
    JobRegistry.Job memory job = jobRegistry.getJob(app.jobId);
    CandidateRegistry.Profile memory profile = candidateRegistry.getProfile(app.candidate);

    string memory prompt = string(
      abi.encodePacked(
        "Candidate Skills: ",
        profile.skills,
        "\\nJob Requirements: ",
        job.requirements,
        "\\nEvaluate the candidate on a scale of 0 to 100. Output ONLY the integer score."
      )
    );

    string memory system = "Return ONLY a single integer between 0 and 100.";

    bytes memory payload = abi.encodeWithSelector(
      ILLMAgent.inferNumber.selector,
      prompt,
      system,
      int256(0),
      int256(100),
      false
    );

    uint256 baseDeposit = platform.getRequestDeposit();

    require(msg.value >= baseDeposit, "Insufficient msg.value passed");

    requestId = platform.createRequest{value: baseDeposit}(
      LLM_AGENT_ID,
      address(this),
      this.handleScreeningResult.selector,
      payload
    );
  }

  function handleScreeningResult(
    uint256 requestId,
    Response[] calldata responses,
    ResponseStatus status,
    Request calldata details
  ) external {}
}
`;

async function main() {
  console.log("Compiling and deploying DebugAgentScreener with typed callback...");

  const fs = await import("fs");
  fs.writeFileSync("contracts/DebugAgentScreener.sol", debugContractSrc);

  await hre.run("compile");

  const [deployer] = await hre.ethers.getSigners();
  const platformAddr = "0x037Bb9C718F3f7fe5eCBDB0b600D607b52706776";
  const jobRegistryAddr = "0x7EC4020C640A04AF93389AC5cFc3984CFDB9b2F2";
  const candidateRegistryAddr = "0xa75085Bc354259EAbDeE5aC32A42e9B87033a805";
  const leaderboardAddr = "0x7690391b7f753E03B93F51dAc8c5Fe223E7D51B8";

  const DebugAgentScreener = await hre.ethers.getContractFactory("DebugAgentScreener");
  const debugScreener = await DebugAgentScreener.deploy(
    platformAddr,
    jobRegistryAddr,
    candidateRegistryAddr,
    leaderboardAddr
  );
  await debugScreener.waitForDeployment();
  const debugAddr = await debugScreener.getAddress();
  console.log(`DebugScreener deployed to: ${debugAddr}`);

  console.log("Calling requestScreening(2)...");
  try {
    const totalDeposit = hre.ethers.parseEther("0.03"); // base deposit
    const tx = await debugScreener.requestScreening(2, { value: totalDeposit, gasLimit: 5000000 });
    const receipt = await tx.wait();
    console.log(`Success! Tx hash: ${receipt?.hash}`);
  } catch (err: any) {
    console.error("FAIL! Revert reason:");
    if (err.data) {
      console.log(`Raw Revert Data: ${err.data}`);
    } else if (err.transaction) {
      try {
        const revertData = await hre.ethers.provider.call({
          from: deployer.address,
          to: debugAddr,
          data: debugScreener.interface.encodeFunctionData("requestScreening", [2]),
          value: hre.ethers.parseEther("0.03"),
          gasLimit: 5000000
        });
        console.log(`Raw Revert Data from Call: ${revertData}`);
      } catch (callErr: any) {
        console.log("Call failed message:", callErr.message);
        if (callErr.data) {
          console.log("Call failed raw data:", callErr.data);
        }
      }
    } else {
      console.error(err);
    }
  }

  // Cleanup
  fs.unlinkSync("contracts/DebugAgentScreener.sol");
}

main().catch(console.error);
