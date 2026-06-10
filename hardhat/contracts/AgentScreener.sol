// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./interfaces/IAgentRequester.sol";
import "./interfaces/ILLMAgent.sol";
import "./JobRegistry.sol";
import "./CandidateRegistry.sol";
import "./Leaderboard.sol";

/**
 * @title AgentScreener
 * @notice The heart of the VERDIKT protocol. Orchestrates the on-chain screening request and receives LLM consensus results.
 */
contract AgentScreener {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  IAgentRequester public immutable platform;
  JobRegistry public immutable jobRegistry;
  CandidateRegistry public immutable candidateRegistry;
  Leaderboard public immutable leaderboard;

  uint256 public constant LLM_AGENT_ID = 12847293847561029384; // Qwen3-30B
  uint256 public constant SUBCOMMITTEE_SIZE = 3;
  uint256 public constant LLM_COST_PER_AGENT = 0.07 ether; // 0.07 STT

  struct Screening {
    uint256 appId;
    uint8 score;
    string recommendation;
    bool done;
  }

  mapping(uint256 => Screening) public screenings;
  mapping(uint256 => uint256) public requestToApp; // requestId -> appId

  address public owner;

  // -------------------------------------------------------------------------
  // Errors
  // -------------------------------------------------------------------------

  error OnlyPlatform();
  error OnlyCandidateRegistry();
  error OnlyOwner();
  error OnlyEmployer();
  error RequestNotFound();
  error ScreeningNotFinished();
  error WithdrawFailed();

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------

  event ScreeningRequested(uint256 indexed appId, uint256 indexed requestId);
  event ScreeningCompleted(uint256 indexed appId, uint8 score, string recommendation);
  event DecisionMade(uint256 indexed appId, bool accepted);

  // -------------------------------------------------------------------------
  // Modifiers
  // -------------------------------------------------------------------------

  modifier onlyOwner() {
    if (msg.sender != owner) revert OnlyOwner();
    _;
  }

  modifier onlyCandidateRegistry() {
    if (msg.sender != address(candidateRegistry)) revert OnlyCandidateRegistry();
    _;
  }

  // -------------------------------------------------------------------------
  // Constructor
  // -------------------------------------------------------------------------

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
    owner = msg.sender;
  }

  // -------------------------------------------------------------------------
  // External Functions
  // -------------------------------------------------------------------------

  /**
   * @notice Triggers an on-chain screening request to the Somnia Agent platform.
   * @dev Must be called by the CandidateRegistry upon candidate application.
   */
  function requestScreening(uint256 appId) external onlyCandidateRegistry returns (uint256 requestId) {
    CandidateRegistry.Application memory app = candidateRegistry.getApplication(appId);
    JobRegistry.Job memory job = jobRegistry.getJob(app.jobId);
    CandidateRegistry.Profile memory profile = candidateRegistry.getProfile(app.candidate);

    // 1. Build the LLM prompt
    string memory prompt = string(
      abi.encodePacked(
        "Candidate Skills: ",
        profile.skills,
        "\nJob Requirements: ",
        job.requirements,
        "\nScreening Criteria: ",
        job.screeningCriteria,
        "\nEvaluate the candidate on a scale of 0 to 100 based on the criteria. Output ONLY the integer score."
      )
    );

    string memory system = "You are a Solidity smart contract agent evaluating candidates. Return ONLY a single integer between 0 and 100.";

    // 2. Encode inferNumber payload (score 0-100)
    bytes memory payload = abi.encodeWithSelector(
      ILLMAgent.inferNumber.selector,
      prompt,
      system,
      int256(0),
      int256(100),
      false // chainOfThought = false for faster/cheaper consensus
    );

    // 3. Compute deposit = platform base fee
    uint256 baseDeposit = platform.getRequestDeposit();

    // 4. Submit request to the platform
    requestId = platform.createRequest{value: baseDeposit}(
      LLM_AGENT_ID,
      address(this),
      this.handleScreeningResult.selector,
      payload
    );

    // 5. Store mappings
    requestToApp[requestId] = appId;

    emit ScreeningRequested(appId, requestId);
  }

  /**
   * @notice Demo helper to immediately complete a screening (bypasses the external Somnia agent platform).
   * Useful for local testing and full frontend demo without funding the platform or waiting for LLM consensus.
   * In production deployments, rely on the real handleScreeningResult callback.
   */
  function demoCompleteScreening(uint256 appId, uint8 score, string memory recommendation) external {
    // For demo flexibility, allow the applicant or the job employer to trigger completion.
    CandidateRegistry.Application memory app = candidateRegistry.getApplication(appId);
    JobRegistry.Job memory job = jobRegistry.getJob(app.jobId);
    require(
      msg.sender == app.candidate || msg.sender == job.employer || msg.sender == owner,
      "Not authorized for demo complete"
    );

    screenings[appId] = Screening({
      appId: appId,
      score: score,
      recommendation: recommendation,
      done: true
    });

    candidateRegistry.setApplicationStatus(appId, CandidateRegistry.AppStatus.Screened);

    emit ScreeningCompleted(appId, score, recommendation);
  }

  /**
   * @notice Callback called by the Somnia platform once LLM consensus is reached.
   */
  function handleScreeningResult(
    uint256 requestId,
    Response[] calldata responses,
    ResponseStatus status,
    Request calldata /* details */
  ) external {
    if (msg.sender != address(platform)) revert OnlyPlatform();

    uint256 appId = requestToApp[requestId];
    if (appId == 0) revert RequestNotFound();

    if (status == ResponseStatus.Success && responses.length > 0) {
      // Decode result from validators
      int256 scoreVal = abi.decode(responses[0].result, (int256));
      uint8 score = 0;
      if (scoreVal > 100) {
        score = 100;
      } else if (scoreVal > 0) {
        score = uint8(uint256(scoreVal));
      }

      // Derive recommendation from score bands
      string memory recommendation;
      if (score <= 30) {
        recommendation = "reject";
      } else if (score <= 60) {
        recommendation = "interview";
      } else {
        recommendation = "strong_hire";
      }

      screenings[appId] = Screening({
        appId: appId,
        score: score,
        recommendation: recommendation,
        done: true
      });

      // Update application status to Screened
      candidateRegistry.setApplicationStatus(appId, CandidateRegistry.AppStatus.Screened);

      emit ScreeningCompleted(appId, score, recommendation);
    } else {
      // Handle fail/timeout gracefully by writing 0 score
      screenings[appId] = Screening({
        appId: appId,
        score: 0,
        recommendation: "failed",
        done: true
      });

      candidateRegistry.setApplicationStatus(appId, CandidateRegistry.AppStatus.Screened);
      emit ScreeningCompleted(appId, 0, "failed");
    }
  }

  /**
   * @notice Records the final accept/reject hiring decision for a candidate application.
   * @dev Emits decision, updates status, and adjusts leaderboards.
   */
  function recordDecision(uint256 appId, bool accept) external {
    CandidateRegistry.Application memory app = candidateRegistry.getApplication(appId);
    JobRegistry.Job memory job = jobRegistry.getJob(app.jobId);

    if (msg.sender != job.employer) revert OnlyEmployer();
    if (!screenings[appId].done) revert ScreeningNotFinished();

    // 1. Update candidate application status
    candidateRegistry.setApplicationStatus(
      appId,
      accept ? CandidateRegistry.AppStatus.Accepted : CandidateRegistry.AppStatus.Rejected
    );

    // 2. Adjust reputations via Leaderboard
    leaderboard.updateReputation(job.employer, 5, true); // +5 rep to employer for active review
    if (accept) {
      // +score reputation to candidate for successful hire
      leaderboard.updateReputation(app.candidate, screenings[appId].score, false);
    }

    emit DecisionMade(appId, accept);
  }

  // -------------------------------------------------------------------------
  // Funding & Admin
  // -------------------------------------------------------------------------

  receive() external payable {}

  function withdraw() external onlyOwner {
    uint256 balance = address(this).balance;
    (bool success, ) = owner.call{value: balance}("");
    if (!success) revert WithdrawFailed();
  }
}
