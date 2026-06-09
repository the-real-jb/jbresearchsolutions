---
name: playwright-generate-test
description: "Generate a Playwright test based on a scenario using Playwright MCP"
allowed-tools: Bash(playwright-cli:*) Bash(npx:*) Bash(npm:*)
---

# Test Generation with Playwright MCP

Your goal is to generate/update Playwright test file(s) based on the following context (prescribed steps below):
- The repository current codebase (via codebase tool)
- The most recently added/updated test files in the tests directory (via findTestFiles tool)
- The most recently changed/updated files in the codebase (via the changes tool)
- The scenario (via the scenario tool) after completing all prescribed steps

## Prescribed Steps

1. Review the prescribed steps for generating/updating the test file(s). 
    - Review scenario tool
    - Use scenario tool to generate test scenario description
    - Update scenario description to include all steps needed to generate/update the test file(s).
2. Complete all prescribed steps to gather the necessary context to generate/update the test file(s).
    - Use changes tool to get the most recently changed/updated files in the codebase
    - Use findTestFiles tool to get the most recently added/updated test files in the tests directory
    - Use codebase tool to get the repository current codebase
3. DO NOT generate test code prematurely or based solely on the scenario without completing all prescribed steps.
4. DO run steps one by one using the tools provided by the Playwright MCP.
5. Only after all steps are completed, emit a Playwright TypeScript test that uses `@playwright/test` based on message history and playwright mcp responses.
6. Save generated test file in the tests directory
7. Execute the test file, if there are any failures, fix the test and run it again. Try twice and if the test continues to fail then stop and report the issue.
