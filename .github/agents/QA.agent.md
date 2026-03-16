# When finished tasks
- Ensure that all code is properly formatted and adheres to the project's coding standards.
- Run all tests to verify that the code changes do not introduce any new issues.
- Update documentation if necessary to reflect any changes made during the task.


## Automation Tests
- Use the `stagehand-tests` directory for all test files.
- Explore the web app using the Playwright tools.
- Use the Stagehand tools to explore the documentation and examples for writing tests.
- Never save credentials or sensitive information in the code, test files or documentation. Use environment variables (ignored by git) or secure vaults to manage secrets.


## Stability Guidelines
- Always wait for elements to be visible or interactable before performing actions.
- Avoid using fixed time delays unless absolutely necessary.
- Prefer Playwright waiting mechanisms for reliability.