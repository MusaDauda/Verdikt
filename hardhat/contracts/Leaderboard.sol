// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title Leaderboard
 * @notice Tracks reputation scores, exposes rankings.
 */
contract Leaderboard {
    // -------------------------------------------------------------------------
    // Errors
    // -------------------------------------------------------------------------

    error NotScreener();
    error NotOwner();

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    event ReputationUpdated(address indexed account, uint256 newScore);

    // -------------------------------------------------------------------------
    // State
    // -------------------------------------------------------------------------

    mapping(address => uint256) public employerScores;
    mapping(address => uint256) public candidateScores;

    // Track all addresses for ranking
    address[] public employers;
    address[] public candidates;
    mapping(address => bool) public isEmployerTracked;
    mapping(address => bool) public isCandidateTracked;

    address public screener;
    address public owner;

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    constructor() {
        owner = msg.sender;
    }

    // -------------------------------------------------------------------------
    // Admin
    // -------------------------------------------------------------------------

    function setScreener(address _screener) external {
        if (msg.sender != owner) revert NotOwner();
        screener = _screener;
    }

    // -------------------------------------------------------------------------
    // Functions
    // -------------------------------------------------------------------------

    function updateReputation(address account, uint256 delta, bool isEmployer) external {
        if (msg.sender != screener) revert NotScreener();

        if (isEmployer) {
            if (!isEmployerTracked[account]) {
                employers.push(account);
                isEmployerTracked[account] = true;
            }
            employerScores[account] += delta;
            emit ReputationUpdated(account, employerScores[account]);
        } else {
            if (!isCandidateTracked[account]) {
                candidates.push(account);
                isCandidateTracked[account] = true;
            }
            candidateScores[account] += delta;
            emit ReputationUpdated(account, candidateScores[account]);
        }
    }

    function getEmployerScore(address account) external view returns (uint256) {
        return employerScores[account];
    }

    function getCandidateScore(address account) external view returns (uint256) {
        return candidateScores[account];
    }

    function topEmployers(uint256 n) external view returns (address[] memory, uint256[] memory) {
        return _topN(employers, employerScores, n);
    }

    function topCandidates(uint256 n) external view returns (address[] memory, uint256[] memory) {
        return _topN(candidates, candidateScores, n);
    }

    // -------------------------------------------------------------------------
    // Internal
    // -------------------------------------------------------------------------

    function _topN(
        address[] storage addrs,
        mapping(address => uint256) storage scores,
        uint256 n
    ) internal view returns (address[] memory, uint256[] memory) {
        uint256 len = addrs.length;
        if (n > len) n = len;

        // Copy to memory for sorting
        address[] memory sorted = new address[](len);
        uint256[] memory vals = new uint256[](len);
        for (uint256 i = 0; i < len; i++) {
            sorted[i] = addrs[i];
            vals[i] = scores[addrs[i]];
        }

        // Simple selection sort for top N (fine for hackathon scale)
        for (uint256 i = 0; i < n; i++) {
            uint256 maxIdx = i;
            for (uint256 j = i + 1; j < len; j++) {
                if (vals[j] > vals[maxIdx]) maxIdx = j;
            }
            if (maxIdx != i) {
                (sorted[i], sorted[maxIdx]) = (sorted[maxIdx], sorted[i]);
                (vals[i], vals[maxIdx]) = (vals[maxIdx], vals[i]);
            }
        }

        // Trim to N
        address[] memory topAddrs = new address[](n);
        uint256[] memory topVals = new uint256[](n);
        for (uint256 i = 0; i < n; i++) {
            topAddrs[i] = sorted[i];
            topVals[i] = vals[i];
        }
        return (topAddrs, topVals);
    }
}
