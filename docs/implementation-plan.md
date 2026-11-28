# Data Catalogue Implementation Plan

**Status** Planned

The [feature design](data-catalogue-fdd.md) defines the proposed behaviour and API contract. The [story index](stories/README.md) lists dependencies and acceptance criteria. Use the [assessment coverage map](stories/README.md#assessment-coverage) to check the email criteria at each story checkpoint. Story 01 is merged. The Express backend and its Node.js test runner and Supertest setup are in place.

## Implementation sequence

| Increment | Work | Verification before completion |
| --- | --- | --- |
| [01 · Seeded catalogue](stories/01-seeded-catalogue.md) | Set up the Node.js and Express.js app under `backend/` with separate app construction and server startup. Define the record shape, add the exact assessment fixtures and initialise a fresh in-memory repository per app instance. Implement GET. | Test the route against the three complete fixtures, including their original IDs and ordering. Verify that separate app instances start with independent state. |
| [02 · OpenAI curation and local fallback](stories/02-curate-metadata.md) | Add a standalone curator that requests tags and a one-sentence summary from OpenAI. Share a fixed tag vocabulary with the local mock, which can produce both fields independently. | Mock provider success and failure. Verify tag normalization, rejection of unknown labels from the result, offline operation, and that provider responses never mutate local rules. |
| [03 · Create API](stories/03-create-dataset.md) | Validate input before curation, preserve the description, and write one record. Return `201` with the appropriate warning after a provider fallback or complete curation failure. | POST then GET the saved record. Check `400` before curation on invalid input, one write per save, and distinct outcomes for normal curation, successful fallback, and unavailable curation. |
| [04 · Delete API](stories/04-delete-dataset.md) | Add removal by ID and map missing records to the proposed `404` response. Can start after 01. | Delete ID `1`, verify it is absent from GET, then exercise repeated deletion and an empty catalogue. |
| [05 · Catalogue page](stories/05-display-catalogue.md) | Set up React under `frontend/`. Add a development proxy, API client, page-scoped CatalogueProvider, and read-only catalogue view. Can start after 01. | Open the frontend against a fresh backend. Check all three rows, loading, empty state and recovery after a failed GET. |
| [06 · Create form](stories/06-add-dataset-form.md) | Add accessible inputs, inline validation and pending feedback. Call the provider’s create action to append the returned record and surface any warning in the form. | Submit the assessment payload and check that it appears as the fourth row. Verify a warning still adds the entry, a failed request preserves the draft, and a pending request prevents repeat submission. |
| [07 · Row deletion](stories/07-delete-from-page.md) | Track pending deletes by ID. Use the provider’s delete action to remove the confirmed ID from current list state and restore usable keyboard focus when a row disappears. | Verify successful and failed deletes without a reload. Once 06 is integrated, test overlapping create and delete responses in both completion orders. |
| [08 · Submission checks](stories/08-verify-submission.md) | Write the local-run README, verify setup from a clean copy, then prepare the selected submission format. | Run backend tests and the frontend checks and build. Walk through the full assessment checklist in the browser. Record commands, outcomes and any skipped checks. |

## Frontend state for Stories 05–07

Mount one `CatalogueProvider` around the catalogue page. Express owns the records. The provider owns the shared browser snapshot, and components access that snapshot and its actions through `useCatalogue()`. Keep HTTP details in the API client.

| Story | Data flow and state ownership |
| --- | --- |
| 05 · Load | On mount, the provider calls `listDatasets()` for `GET /datasets` through the development proxy. It exposes `datasets`, load status, load error, and `reload()`. `CataloguePage` shows accessible loading or error feedback and wires Retry to `reload()`. After a successful load, `DatasetList` reads the records from context and renders rows or the empty state. |
| 06 · Create | The form owns its draft, field errors, pending state, and warning. Its submit handler calls the provider’s create action. On success the provider appends the server-returned record once and returns the result to the form so it can clear the draft and display any warning. On failure the form retains the draft. |
| 07 · Delete | Each row owns its pending and error feedback. Its delete button calls the provider’s delete action with the dataset ID. After server confirmation the provider removes that ID. A failed delete keeps the row available for retry. |

For Stories 06 and 07, apply successful mutations using functional state updates so overlapping responses both take effect. Verify Story 05 through the rendered page: delay GET to observe loading, return an empty array to observe the empty state, and fail then retry to see the recovered rows. Also run the frontend against the seeded Express API and check each row’s name, owner, tags, and summary.

## Curation design for Stories 02, 03, and 06

1. **Shared vocabulary.** Define the canonical tags, aliases, and order in `backend/src/datasets/dataset.curation-rules.js`. Include the vocabulary in the OpenAI request. Normalize provider tags using the same aliases, discard unknown labels, remove duplicates, and return tags in canonical order. A provider response never adds tags or changes keyword rules. A valid empty tag array can still accompany a useful summary.
2. **Primary and fallback paths.** Request structured tags and a one-sentence summary from the OpenAI Responses API. Validate the output before accepting it. If the provider cannot supply usable output, the local mock derives tags from case-insensitive keyword and phrase matches and takes a short summary from the description. OpenAI and the mock may choose different subsets of the vocabulary and phrase summaries differently. Reuse of earlier OpenAI results is outside the initial implementation.
3. **Save and feedback.** The create service preserves the submitted description and writes the selected curation result once. The local-only mode runs the mock without a warning when OpenAI is unconfigured. A failed live attempt followed by successful local curation returns `201` with a fallback warning. If both paths fail, save empty tags and summary and return `201` with the FDD's `curation_unavailable` warning. The form displays the warning returned by the API.
4. **Verification.** Run `npm --prefix backend test` after each backend increment. Use mocked provider responses to cover success, timeout, connection or API errors, refusals, and unusable output. Compare both paths against the canonical vocabulary and verify that the Trade Confirmations example and an unrelated description get relevant results. At API integration, assert that the original description is preserved and the subsequent GET includes the record in each successful save case.

**Configuration and warnings.** Use OpenAI when `OPENAI_API_KEY` is configured and run the local mock silently when the key is absent. Default to `gpt-6-luna` for live curation. Allow `OPENAI_MODEL` to override it. Live requests are metered. For a zero-cost exercise run, leave `OPENAI_API_KEY` unset. Make one provider attempt with a 5-second default timeout configurable in the backend configuration map. Disable provider retries. When local fallback succeeds after a provider failure, return `curation_fallback` with “Dataset saved using local curation.” When both paths fail, use `curation_unavailable`.

Reconcile the older curation split in Story 02 and verify that the FDD and Story 03 document both warning outcomes before API integration.

## Implementation choices and checkpoints

- **Working assumptions.** The selected stack is React and Express.js on Node.js. The plan uses single-process in-memory storage and OpenAI curation with a local keyword fallback. Required non-blank owner, `404` for an unknown delete ID, and the FDD response shapes are proposed defaults. Confirm any changes to these assumptions before implementing the affected increment.
- **Backend checks.** Use the existing Node.js test runner and Supertest for Express route tests. Keep API tests isolated with a fresh repository. Make the curator replaceable in service or route tests so degraded curation can be verified reliably.
- **Frontend checks.** Use focused component or integration checks for delayed requests, error responses and overlapping mutations. Use the running app for the assessment walkthrough and keyboard checks. Record exact commands once the tooling exists.
- **First milestone.** After 01 and 05, a reviewer can open the page and see the supplied catalogue. After 06 and 07, the complete register-and-delete workflow runs through the real API.
- **Completion.** Advance one story at a time. Mark a story complete when its acceptance criteria are met and verification evidence is recorded. The final walkthrough should cover the normal save, save with a curation warning, deletion, and the trade-offs of in-memory storage and local curation.
