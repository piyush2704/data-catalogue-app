# 08 · Verify and document the submission

**Status** Complete

**Dependencies** Stories 01–07

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a reviewer, I can launch the app locally and reproduce the assessment checklist.

## Scope

Create the short submission README and run the final checks from a clean copy or equivalent fresh setup.

## Acceptance criteria

- README covers prerequisites, installation, backend and frontend startup, local URL, test commands, and reset behaviour.
- The API checklist and browser checklist pass, including the supplied payload, validation errors, and deletion without reload. Verify keyboard operation and degraded curation.
- Record test outcomes and any limitations. Prepare the repository or ZIP for handoff and be ready to explain architecture, data flow, testing, and production trade-offs.
- Walk through a normal save and a save with failed curation. Explain the code structure, API and data flow, validation, error handling, curation choice, frontend state, and the tests that cover both flows.
- Prepare to explain how the design would evolve for scalability, reliability, security, persistence, and maintainability. Use the implementation trade-offs and observed limitations as examples.

## Verification evidence

See the [submission README](../../README.md) for the clean-copy baseline, run commands, browser walkthrough, test outcomes and live-provider limitation.
