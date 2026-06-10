// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ILLMAgent — Somnia LLM Inference agent method selectors
 * @dev Used to encode payloads for the on-chain agent. VERDIKT uses inferNumber for scoring.
 */
interface ILLMAgent {
    function inferNumber(
        string calldata prompt,
        string calldata system,
        int256 minValue,
        int256 maxValue,
        bool chainOfThought
    ) external returns (int256 response);

    function inferString(
        string calldata prompt,
        string calldata system,
        bool chainOfThought,
        string[] calldata allowedValues
    ) external returns (string memory response);
}
