# Repository Guidelines

## Project Structure and Module Organization

The workspace currently contains only this contributor guide. When adding code, use the chosen framework's directory conventions. Keep source, tests, and runtime assets in predictable locations, and document their paths in the README once they exist. Group related modules by feature and use names that describe what each module does.

## Build, Test, and Development Commands

There are no build, test, or local run commands yet. When adding a toolchain, document the commands contributors can run from the repository root. Include how to install dependencies, start the project locally, run tests, and build it if applicable. List any required runtime version and configuration variables alongside the setup instructions.

## Coding Style and Naming Conventions

Follow the formatting conventions of the language and tools used by the files you change. Once the project adopts a formatter or linter, use its tracked configuration for indentation and other style settings. Use descriptive names and avoid mixing unrelated formatting changes into a contribution.

## Testing Guidelines

A test framework and coverage target have yet to be established. When introducing tests, follow the runner's file naming and discovery conventions. Cover the behavior the change adds or affects and document how to run an individual test and the full suite.

## Commits and Pull Requests

There is no local Git history to draw conventions from. Use short, imperative commit subjects, such as “Add local setup instructions.” In a pull request, summarize the change, explain how you verified it, and link a related issue when available. Include screenshots when a change affects the interface.
