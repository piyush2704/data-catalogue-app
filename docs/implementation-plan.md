# Data Catalogue Implementation Plan

**Status** Planned

The [feature design](data-catalogue-fdd.md) defines the proposed behaviour and API contract. The [story index](stories/README.md) lists dependencies and acceptance criteria. Use the [assessment coverage map](stories/README.md#assessment-coverage) to check the email criteria at each story checkpoint. The repository has no application scaffolding or test tooling yet.

## Implementation sequence

| Increment | Work | Verification before completion |
| --- | --- | --- |
| [01 · Seeded catalogue](stories/01-seeded-catalogue.md) | Set up the Node.js and Express.js app under `backend/` with separate app construction and server startup. Define the record shape, add the exact assessment fixtures and initialise a fresh in-memory repository per app instance. Implement GET. | Test the route against the three complete fixtures, including their original IDs and ordering. Verify that separate app instances start with independent state. |
| [02 · Keyword curation](stories/02-curate-metadata.md) | Implement a deterministic curator in its own backend module. Derive deduplicated tags from keyword and phrase matches and a short summary from the description. This can start independently of 01. | Check the supplied Trade Confirmations example, a distinct dataset, and text with no keyword matches. Verify repeatability and response shape. |
| [03 · Create API](stories/03-create-dataset.md) | Add request validation, the create route and a service that validates curation output before writing one record. Map invalid requests to `400`. If curation fails, save fallback fields and return `201` with the warning. | POST then GET the saved record. Test missing name and description separately, invalid field types, and malformed JSON. Inject both a throwing curator and an invalid result and verify one persisted record per successful request. |
| [04 · Delete API](stories/04-delete-dataset.md) | Add removal by ID and map missing records to the proposed `404` response. Can start after 01. | Delete ID `1`, verify it is absent from GET, then exercise repeated deletion and an empty catalogue. |
| [05 · Catalogue page](stories/05-display-catalogue.md) | Set up React under `frontend/`. Add a development proxy, API client, and read-only catalogue view. Can start after 01. | Open the frontend against a fresh backend. Check all three rows, loading, empty state and recovery after a failed GET. |
| [06 · Create form](stories/06-add-dataset-form.md) | Add accessible inputs, inline validation and pending feedback. Use the create response to insert the saved row and surface any warning. | Submit the assessment payload and check that it appears as the fourth row. Verify a warning still adds the entry, a failed request preserves the draft, and a pending request prevents repeat submission. |
| [07 · Row deletion](stories/07-delete-from-page.md) | Track pending deletes by ID. Apply successful responses to current list state and restore usable keyboard focus when a row disappears. | Verify successful and failed deletes without a reload. Once 06 is integrated, test overlapping create and delete responses in both completion orders. |
| [08 · Submission checks](stories/08-verify-submission.md) | Write the local-run README, verify setup from a clean copy, then prepare the selected submission format. | Run backend tests and the frontend checks and build. Walk through the full assessment checklist in the browser. Record commands, outcomes and any skipped checks. |

## Implementation choices and checkpoints

- **Working assumptions.** The selected stack is React and Express.js on Node.js. The plan uses single-process in-memory storage and a keyword curator. Required non-blank owner, `404` for an unknown delete ID, and the FDD response shapes are proposed defaults. Confirm any changes to these assumptions before implementing the affected increment.
- **Backend checks.** Use the Node.js test runner and Supertest for Express route tests as proposed tooling. Keep API tests isolated with a fresh repository. Make the curator replaceable in service or route tests so degraded curation can be verified reliably.
- **Frontend checks.** Use focused component or integration checks for delayed requests, error responses and overlapping mutations. Use the running app for the assessment walkthrough and keyboard checks. Record exact commands once the tooling exists.
- **First milestone.** After 01 and 05, a reviewer can open the page and see the supplied catalogue. After 06 and 07, the complete register-and-delete workflow runs through the real API.
- **Completion.** Advance one story at a time. Mark a story complete when its acceptance criteria are met and verification evidence is recorded. The final walkthrough should cover the normal save, save with a curation warning, deletion, and the trade-offs of in-memory storage and local curation.
