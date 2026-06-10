// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./JobRegistry.sol";

/**
 * @title CandidateRegistry
 * @notice Holds candidate profiles and applications. The apply path triggers screening.
 */
contract CandidateRegistry {
    // -------------------------------------------------------------------------
    // Types
    // -------------------------------------------------------------------------

    enum AppStatus { Pending, Screening, Screened, Accepted, Rejected }

    struct Profile {
        address wallet;
        string handle;
        string skills;
        bytes32 experienceHash;
        bool exists;
    }

    struct Application {
        uint256 id;
        uint256 jobId;
        address candidate;
        AppStatus status;
    }

    // -------------------------------------------------------------------------
    // Errors
    // -------------------------------------------------------------------------

    error ProfileRequired();
    error ProfileExists();
    error AlreadyApplied();
    error JobNotOpen();
    error NotScreener();
    error NotOwner();
    error AppNotFound();

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    event ProfileCreated(address indexed candidate);
    event ApplicationSubmitted(uint256 indexed appId, uint256 indexed jobId, address indexed candidate);

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    mapping(address => Profile) public profiles;
    mapping(uint256 => Application) public applications;
    uint256 public appCount;

    JobRegistry public immutable jobRegistry;
    address public screener;   // AgentScreener address — set after deploy
    address public owner;

    // Track applications per candidate per job to prevent duplicates
    mapping(address => mapping(uint256 => bool)) public hasApplied;

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    constructor(address _jobRegistry) {
        jobRegistry = JobRegistry(_jobRegistry);
        owner = msg.sender;
    }

    // -------------------------------------------------------------------------
    // Modifiers
    // -------------------------------------------------------------------------

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    // -------------------------------------------------------------------------
    // Admin
    // -------------------------------------------------------------------------

    function setScreener(address _screener) external onlyOwner {
        screener = _screener;
    }

    // -------------------------------------------------------------------------
    // Functions
    // -------------------------------------------------------------------------

    function createProfile(string calldata handle, string calldata skills, bytes32 experienceHash) external {
        if (profiles[msg.sender].exists) revert ProfileExists();

        profiles[msg.sender] = Profile({
            wallet: msg.sender,
            handle: handle,
            skills: skills,
            experienceHash: experienceHash,
            exists: true
        });
        emit ProfileCreated(msg.sender);
    }

    function applyToJob(uint256 jobId) external returns (uint256 appId) {
        if (!profiles[msg.sender].exists) revert ProfileRequired();
        if (hasApplied[msg.sender][jobId]) revert AlreadyApplied();

        // Verify job is open
        JobRegistry.Job memory job = jobRegistry.getJob(jobId);
        if (job.status != JobRegistry.JobStatus.Open) revert JobNotOpen();

        hasApplied[msg.sender][jobId] = true;
        appId = ++appCount;

        applications[appId] = Application({
            id: appId,
            jobId: jobId,
            candidate: msg.sender,
            status: AppStatus.Screening
        });

        emit ApplicationSubmitted(appId, jobId, msg.sender);

        // Trigger screening via AgentScreener
        if (screener != address(0)) {
            // Call requestScreening on AgentScreener
            // Using low-level call to avoid circular dependency
            (bool success, ) = screener.call(
                abi.encodeWithSignature("requestScreening(uint256)", appId)
            );
            success; // Silence warning
            // If screening fails, application still stands as Pending
            // It can be retried or scored manually
        }
    }

    function setApplicationStatus(uint256 appId, AppStatus status) external {
        if (msg.sender != screener) revert NotScreener();
        if (applications[appId].candidate == address(0)) revert AppNotFound();
        applications[appId].status = status;
    }

    function getApplication(uint256 appId) external view returns (Application memory) {
        if (applications[appId].candidate == address(0)) revert AppNotFound();
        return applications[appId];
    }

    function getProfile(address addr) external view returns (Profile memory) {
        return profiles[addr];
    }
}
