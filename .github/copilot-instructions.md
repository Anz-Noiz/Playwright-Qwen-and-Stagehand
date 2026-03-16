# Task Completion Guidelines

When a task is completed, make sure to follow these steps:

- Verify that the code follows the project's style and formatting standards.
- Execute the complete test suite to confirm that the recent changes did not break existing functionality.
- Update any relevant documentation so it reflects the latest implementation.

# Automated Testing Guidelines

Use the following practices when creating or maintaining automated tests:

- Navigate and analyze the web application using Playwright tools when needed.
- Review the Stagehand documentation and available examples before implementing new tests.
- Ensure that tests are deterministic and do not rely on external factors that could cause flakiness.
- Use descriptive names for test cases and include clear assertions to validate expected outcomes.
- Do not modify existing tests unless the change is required for the feature being implemented.
-Use the QA Agent instructions to generate Playwright tests

## Stability Guidelines
- Always wait for elements to be visible or interactable before performing actions.
- Avoid using fixed time delays unless absolutely necessary.
- Prefer Playwright waiting mechanisms for reliability.