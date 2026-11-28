# Data Catalogue Feature Design Document

**Status** Draft. The technical assessment defines the required outcomes. The design and contract choices below are proposed for implementation.

## User and outcome

A catalogue contributor needs to register dataset metadata and see a useful description of what the dataset contains. A reviewer needs to run the app locally and exercise the complete workflow with the supplied examples. The repository currently contains engineering rules and skills. There is no existing app, API, data store, or ontology.

## Assessment scope

- One page with a registration form and a catalogue list. The form collects name, owner, and description. Each row shows name, owner, tags, and summary, with a delete action.
- Three REST endpoints for listing, creating, and deleting datasets. Creation automatically runs curation. A curation failure still results in a saved record and a visible warning.
- Three supplied records are present on startup. React and FastAPI are preferred. In-memory storage and a keyword-based curator are permitted.
- Deliver the implemented app as a GitHub repository or ZIP with a short local-run README. A live link or recording is optional.

Editing, search, authentication, durable storage, and deployment are outside the proposed first release. The assessment calls for discussing production evolution in the interview.

## Proposed design

### Application structure

Use Express.js on Node.js in `backend/` and React in `frontend/`. The assessment allows any framework. Express.js was selected because the candidate already knows it and can explain the implementation confidently. Keep the Express router, input validation, dataset service, repository, and curator in separate modules. Create a fresh repository when the Express app is constructed. Keep the app separate from the process that starts listening so tests can exercise its routes with an isolated repository and curator. The frontend page owns the catalogue and coordinates mutations. Keep form draft state in the form, row rendering in the list, and HTTP requests in the API client.

For local development, expose the backend through a frontend development proxy for `/datasets`. The browser uses a relative URL. Document both startup commands and the frontend URL in the submission README. The proposed mock runs locally with no API key.

#### Express backend layout

Group dataset code by feature. Keep the route handlers in `dataset.routes.js` for the three endpoints.

```text
backend/
├── package.json
├── src/
│   ├── app.js
│   ├── server.js
│   └── datasets/
│       ├── dataset.routes.js
│       ├── dataset.validation.js
│       ├── dataset.service.js
│       ├── dataset.repository.js
│       ├── dataset.curator.js
│       └── dataset.fixtures.js
└── test/
    ├── datasets.api.test.js
    └── dataset.curator.test.js
```

| Module | Responsibility |
| --- | --- |
| `app.js` | Expose `createApp()`, configure JSON parsing and error handling, mount the router, and wire a fresh seeded repository and curator by default. Allow tests to supply replacements. |
| `server.js` | Construct the app and start listening on the configured port. |
| `dataset.routes.js` | Register GET, POST, and DELETE. Call input validation and the service, then translate outcomes into HTTP responses. |
| `dataset.validation.js` | Validate and normalise the create body, producing field errors for invalid input. |
| `dataset.service.js` | Coordinate dataset operations. For create, call the curator, apply fallback if needed, and save the record once. |
| `dataset.repository.js` | Own in-memory records, insertion order, and deletion by ID. |
| `dataset.curator.js` | Derive tags and a summary from submitted metadata. |
| `dataset.fixtures.js` | Hold the three exact startup records shown below. |

For a create request, the router validates the parsed body and calls the service. The service curates the metadata and asks the repository to save it. The router returns the saved record and any curation warning. Use `createApp()` in API tests to start from fresh fixtures and inject a failing curator. Verify that POST still returns `201` with a warning and that a subsequent GET contains the record. Use curator unit tests to check that different descriptions produce relevant output.

### Data and startup

Each record contains a server-assigned string `id`, string fields `name`, `owner`, and `description`, an array of string `tags`, and a string `summary`. Seed the in-memory repository once per backend startup with the supplied records and their existing curation, in this order.

#### Exact startup fixtures

Use this array as the seed data and as the expected response body for the first `GET /datasets` against a fresh backend. Preserve all values verbatim, including tag casing, tag order, descriptions, and summaries. Seed records already have curation.

```json
[
  {
    "id": "1",
    "name": "Customer Transactions",
    "owner": "Finance Team",
    "description": "Contains daily transaction records including transaction ID, customer ID, amount, currency, and timestamp.",
    "tags": [
      "finance",
      "transactions",
      "PII",
      "daily"
    ],
    "summary": "A daily feed of customer transaction records covering amounts, currencies, and timestamps."
  },
  {
    "id": "2",
    "name": "Product Inventory",
    "owner": "Operations Team",
    "description": "Snapshot of warehouse stock levels by SKU, including product name, quantity on hand, and reorder threshold.",
    "tags": [
      "inventory",
      "operations",
      "warehouse"
    ],
    "summary": "A warehouse snapshot tracking stock levels and reorder thresholds per product SKU."
  },
  {
    "id": "3",
    "name": "Employee Directory",
    "owner": "HR Team",
    "description": "List of current employees with name, department, role, and office location. Updated weekly.",
    "tags": [
      "HR",
      "PII",
      "employees",
      "weekly"
    ],
    "summary": "A weekly-refreshed directory of employees including role, department, and location."
  }
]
```

Return records in insertion order. Assign new records unique server-generated string IDs. UUID strings for new records are the proposed default. Run the assessment app with one backend process so requests share the same in-memory catalogue. Restarting restores the seeds and discards changes made during the previous run. Deleting a record does not cause reseeding during the same run.

### API contract

The assessment specifies success status codes for create and delete and a validation status for missing name or description. The response shapes and remaining status codes are proposed.

| Request | Response | Behaviour |
| --- | --- | --- |
| `GET /datasets` | `200`, array of records | Return the full current catalogue, including an empty array when every entry has been deleted. |
| `POST /datasets` | `201`, object containing `dataset` and optional `warning` | Validate the supplied metadata, curate it, and store one record. Return the stored record. Include a warning if fallback curation fields were used. |
| `DELETE /datasets/:id` | `200`, object containing deleted `id` | Remove the matching record. Return `404` if the ID is absent, including on a repeated delete. |

Proposed create validation trims leading and trailing whitespace and requires all three fields to be non-blank strings. Reject malformed JSON, missing fields, blank values, and wrong types with `400`. Parse JSON with Express middleware and validate the create body before calling the dataset service. Map malformed JSON from the parser and invalid request bodies to the same `400` error format. Treat duplicate names as valid and identify records by ID.

Use a consistent error object with a machine-readable `code`, a human-readable `message`, and optional field errors for validation. Unexpected storage errors return a generic server error and do not report a successful save. The curation warning uses a code such as `curation_unavailable` and a user-facing message.

#### Response details

The create request body contains `name`, `owner`, and `description`. ID and curation fields are generated on the server. A successful normal create returns `{ "dataset": { ... } }`. A saved record with unavailable curation adds `"warning": { "code": "curation_unavailable", "message": "Dataset saved. Tags and summary are unavailable." }`. GET returns records with the same dataset fields. Warnings describe the create outcome and are not stored on the record.

Use `{ "code": "validation_error", "message": "Check the dataset details.", "field_errors": { "name": "Enter a dataset name." } }` as the validation shape. Include `field_errors` when feedback can be tied to specific inputs. For the proposed error responses, use `404` with code `dataset_not_found` for an absent ID and `500` with code `internal_error` and a generic message for unexpected server failures. Omit `field_errors` when there is no field to correct. A successful delete returns `{ "id": "1" }` when deleting the first seed.

#### Trade Confirmations example

Send this body to `POST /datasets` with `Content-Type: application/json`.

```json
{
  "name": "Trade Confirmations",
  "owner": "Middle Office",
  "description": "Daily export of confirmed trades including instrument type, counterparty, notional value, and settlement date."
}
```

The assessment gives this approximate curation output. Use it to judge relevance. The mock may produce different wording.

```json
{
  "tags": [
    "trading",
    "finance",
    "settlements",
    "daily"
  ],
  "summary": "A daily export of confirmed trade records covering instrument types, counterparties, and settlement details."
}
```

A normal response returns `201` with the generated ID, all three submitted metadata fields, and populated curation within `dataset`. A curation failure still returns `201`, with `tags: []`, `summary: ""`, and the top-level `warning`. A subsequent GET includes the saved record in either case.

Proposed request defaults are to reject extra fields with `400`, accept duplicate names, and preserve internal whitespace while trimming field boundaries. Missing or invalid values are rejected before calling the curator or mutating storage. For a field-specific error, key `field_errors` by the input name.

### Backend responsibilities and data flow

1. Routes parse and validate requests and translate service results into HTTP responses.
2. The dataset service coordinates creation. It passes validated dataset metadata to the curator and checks that the result has a string tag array and a non-empty single-sentence summary. It assigns an ID and writes the complete record to the repository.
3. The curator uses case-insensitive keyword and phrase matching with a small topic and frequency vocabulary, deduplicates tags, and returns them in deterministic order. The summary should reflect the supplied description, including on inputs with no keyword matches. The Trade Confirmations example should produce tags related to trading, finance, settlement, and daily cadence and a summary grounded in the description.
4. If curation throws or returns unusable output, the service saves the record with `tags: []` and `summary: ""` and returns the curation warning. Curation runs before the repository write, so there is one write per successful request.
5. The repository owns record storage, insertion order, and removal by ID. Listing and deletion have no dependency on curation.

For the initial rules, match words or phrases in the description without regard to case. Use a fixed rule order and emit each matched tag once. Include signals for trades, settlement, and daily or weekly cadence so the Trade Confirmations example exercises several rules. Use the first meaningful sentence of the description as a simple extractive summary. If no rules match, an empty tag array with a usable summary is a successful result. Check output shape at the service boundary. A missing summary, a non-string summary, or a tag array containing non-string or blank items triggers the curation fallback.

The proposed mock needs no provider credentials or network access. It makes the demonstration repeatable and covers the assessment's curation workflow. A live LLM would add prompt and structured-output work, network latency, and provider failures. If selected, give it only the submitted metadata, ask for a JSON string array and a single-sentence summary, validate the returned shape, and apply the same fallback on timeout or malformed output.

### Frontend behaviour

- On mount, load the catalogue and show a loading state. Show a clear message on load failure and an empty state if the request succeeds with no records.
- Use a labelled form and list with separate components and an API client. Validate required fields inline before submission and associate messages with their fields. Keep keyboard focus usable throughout the flow.
- While creating, show a pending state and disable repeat submissions. On `201`, append the server-returned record, clear the form, and surface any curation warning. Display a readable placeholder for missing curation. On request failure, keep the draft and show the error.
- Give each delete button an accessible name that identifies the dataset. Disable that row's button while the request is pending. Remove the row after success. On failure, retain the row and show the error.
- Ensure loading, error, and warning messages are available to assistive technology. Keep the browser page mounted during creation and deletion.

Suggested controls are single-line Name and Owner fields, a multiline Description field, and an Add dataset button. Display the form above the list and name delete controls with the dataset they affect. Use “No tags available” and “Summary unavailable” for missing curation. Show a separate create warning only when the server returns it, since successful curation can legitimately produce zero tags for unfamiliar metadata.

### State and failure handling

- Track the initial list request, create request, and pending deletes separately. Track deletes by ID so the rest of the catalogue stays usable during a row request. Apply each successful mutation to the latest list state so overlapping responses do not restore a deleted record or discard a new one.
- Keep catalogue mutations unavailable until the initial GET succeeds. Offer a retry if that GET fails. Once loaded, an empty catalogue still allows registration.
- Show field errors next to their inputs and associate them with the fields. Show a form-level error for a request failure that has no field errors. A successful create with a warning still clears the draft and renders the saved entry.
- On failed delete, leave the row visible and show feedback near the affected row. After successful keyboard deletion, move focus to the next available delete control or back to the form if no rows remain.

### Verification approach

Use a fresh seeded repository per API test. Exercise validation and CRUD through the API, verify the curator with fixture descriptions, and inject a failing or malformed curator for the fallback path. Check the UI against both API success and failure responses. Complete the assessment checklist with the running app and record the commands, outcomes, and any skipped checks before submission.

## Acceptance criteria

| Scenario | Expected result |
| --- | --- |
| Fresh backend and page load | GET returns the three supplied records with their original IDs and curation. The page shows all three names, owners, tag lists, and summaries. |
| Create Trade Confirmations | Submit name `Trade Confirmations`, owner `Middle Office`, and description `Daily export of confirmed trades including instrument type, counterparty, notional value, and settlement date.` POST returns `201` with a new ID, relevant tags, and a relevant summary. GET includes the new record and the UI shows it as a fourth row without reloading. |
| Missing name or description | Test each missing field separately. The API returns `400` with a descriptive error and creates no entry. A blank field in the UI shows an inline error. |
| Delete a seeded entry | DELETE for ID `1` returns `200` and the next GET omits it. Deleting through the page removes the row without reloading. A repeated delete returns the proposed `404`. |
| Curator fails or returns invalid output | POST returns `201` with the saved record, fallback curation fields, and a warning. GET includes the entry and the UI reports the curation failure while showing the saved row. |
| Request errors and pending states | A delayed create shows pending feedback and blocks duplicate submission. Failed create preserves the form inputs. Failed delete preserves the row. |
| Accessible operation | A keyboard user can fill, submit, and delete. Inputs and buttons have meaningful accessible names, and feedback is discoverable. |
| Curation varies with input | Distinct dataset descriptions produce relevant, distinct curation. An unmatched description still produces a usable summary. |

Verify the HTTP contract with a fresh store per scenario. Exercise curator failures using a test double and run the supplied payload through the browser as an end-to-end check. The assessment allows approximate curation wording, so verify relevance alongside output shape.

## Decisions and interview trade-offs

- **Curation** The proposed keyword mock optimises for a repeatable local demonstration. Use an LLM only if demonstrating prompt design is a priority.
- **Owner validation** The form and payload include owner. The assessment explicitly tests missing name and description. Requiring non-blank owner is a proposed interpretation.
- **Production evolution** Durable storage would support restarts and multiple workers. Slow curation could move to a background job with an observable status. Authentication and authorisation would govern registration and deletion. A live provider would require a policy for which metadata may leave the system, credentials management, and monitoring of curation failures and latency.

## Implementation stories

See the [ordered story list](stories/README.md) for dependencies and acceptance criteria, and the [implementation plan](implementation-plan.md) for build order and verification checkpoints. Run the Trade Confirmations browser flow against a fresh backend to verify it appears as the fourth row. Use a fresh backend or reset test storage before each independent API scenario, especially when deleting seed ID `1`.
