// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title JobRegistry
 * @notice Holds open jobs and their screening criteria.
 */
contract JobRegistry {
    // -------------------------------------------------------------------------
    // Types
    // -------------------------------------------------------------------------

    enum JobStatus { Open, Closed }

    struct Job {
        uint256 id;
        address employer;
        string title;
        string company;
        string location;
        string requirements;
        uint256 tokenBudget;
        string screeningCriteria;
        JobStatus status;
        uint256 postedAt;
    }

    // -------------------------------------------------------------------------
    // Errors
    // -------------------------------------------------------------------------

    error NotJobOwner();
    error JobNotFound();
    error JobNotOpen();

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    event JobPosted(uint256 indexed jobId, address indexed employer);
    event JobClosed(uint256 indexed jobId);

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    mapping(uint256 => Job) public jobs;
    uint256 public jobCount;

    // -------------------------------------------------------------------------
    // Functions
    // -------------------------------------------------------------------------

    function postJob(
        string calldata title,
        string calldata company,
        string calldata location,
        string calldata requirements,
        uint256 tokenBudget,
        string calldata screeningCriteria
    ) external returns (uint256 jobId) {
        jobId = ++jobCount;
        jobs[jobId] = Job({
            id: jobId,
            employer: msg.sender,
            title: title,
            company: company,
            location: location,
            requirements: requirements,
            tokenBudget: tokenBudget,
            screeningCriteria: screeningCriteria,
            status: JobStatus.Open,
            postedAt: block.timestamp
        });
        emit JobPosted(jobId, msg.sender);
    }

    function closeJob(uint256 jobId) external {
        Job storage job = jobs[jobId];
        if (job.employer == address(0)) revert JobNotFound();
        if (job.employer != msg.sender) revert NotJobOwner();
        if (job.status != JobStatus.Open) revert JobNotOpen();

        job.status = JobStatus.Closed;
        emit JobClosed(jobId);
    }

    function getJob(uint256 jobId) external view returns (Job memory) {
        if (jobs[jobId].employer == address(0)) revert JobNotFound();
        return jobs[jobId];
    }

    function listOpenJobs() external view returns (uint256[] memory) {
        // Count open jobs first
        uint256 openCount;
        for (uint256 i = 1; i <= jobCount; i++) {
            if (jobs[i].status == JobStatus.Open) openCount++;
        }

        // Collect IDs
        uint256[] memory openIds = new uint256[](openCount);
        uint256 idx;
        for (uint256 i = 1; i <= jobCount; i++) {
            if (jobs[i].status == JobStatus.Open) {
                openIds[idx++] = i;
            }
        }
        return openIds;
    }
}
