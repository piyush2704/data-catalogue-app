# Data Catalogue

Register a dataset by name, owner and description. The catalogue generates tags and a summary, displays the saved record, and supports deletion by ID. The local demo runs without an API key. Restarting the backend resets the catalogue to the three assessment records.

![Catalogue showing Customer Transactions, Product Inventory and Employee Directory with their owners, tags and summaries](docs/images/catalogue.png)

## Run locally

Use Node.js 24 and npm. The verified environment used Node.js 24.22.2 and npm 11.19.1. From the repository root, install both packages:

```sh
npm ci --prefix backend
npm ci --prefix frontend
```

Start Express in one terminal. The empty key selects local curation for this process:

```sh
OPENAI_API_KEY='' npm --prefix backend start
```

Start Vite in a second terminal from the same root:

```sh
npm --prefix frontend run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [the catalogue](http://127.0.0.1:5173) or inspect [the dataset API](http://127.0.0.1:3000/datasets). If ports are occupied, set `PORT` on the backend, point the frontend’s `API_ORIGIN` at that backend, and choose a free Vite port with `--port`. Stop each process with Ctrl+C.

## Folder structure

```text
backend/
  src/
    server.js                  HTTP listener and startup errors
    app.js                     Express wiring, request IDs and error middleware
    datasets/                  Routes, validation, registration service, repository,
                               seed fixtures, curator and shared tag rules
  test/                        HTTP contract and curation tests
frontend/
  src/
    main.jsx                   React entry point
    App.jsx                    Application root
    features/catalogue/
      components/              Catalogue page, dataset list and registration form
      context/                 Shared catalogue state and provider
      hooks/                   Hook for consuming catalogue state
      services/                HTTP client for listing, creating and deleting
  vite.config.js               Development proxy and build configuration
docs/
  data-catalogue-fdd.md         Functional design and assessment criteria
  implementation-plan.md       Implementation sequence
  stories/                     Story scope and acceptance criteria
  ontology/                    Source-backed guide to the codebase
  images/                      Screenshots used in this walkthrough
.agents/skills/                Repository-local AI development workflows
```

## Reviewer walkthrough

1. On a fresh start, check the three seeded records. Open **Add dataset** and try saving blank fields to see inline validation.
2. Enter **Trade Confirmations**, owner **Middle Office**, and description **Daily export of confirmed trades including instrument type, counterparty, notional value, and settlement date.** Save. A fourth row appears without reloading. Local curation yields `trading`, `finance`, `settlements`, and `daily`.
3. Select **Delete** on Customer Transactions. Cancel keeps the row. Confirming removes it and a subsequent GET omits ID `1`. The dialogs support keyboard operation and Escape.
4. Run the backend tests below to exercise a provider failure without credentials. The service saves the local result with a warning. If curation fails entirely, the record still saves with empty curation fields and an unavailable warning.

### Registration and deletion in the UI

| Register a dataset | Validate a submission |
| --- | --- |
| ![Registration dialog filled with the Trade Confirmations assessment example](docs/images/register-dataset.png) | ![Blank submission with inline messages for name, owner and description](docs/images/registration-validation.png) |

<details>
<summary>View the saved dataset and delete walkthrough</summary>

After saving, Trade Confirmations appears as the fourth row with its tags and summary.

![Four catalogue records and the successful save message](docs/images/dataset-saved.png)

The confirmation dialog identifies the record by name. Cancel or Escape returns to the list.

![Confirmation dialog for deleting Customer Transactions](docs/images/confirm-deletion.png)

After confirming and reloading, the API returns three records. Trade Confirmations is present and Customer Transactions has been removed.

![Three remaining datasets after the confirmed deletion and reload](docs/images/dataset-deleted.png)

</details>

## API design

The Express API listens on `http://127.0.0.1:3000` by default. Each dataset contains string fields `id`, `name`, `owner`, `description` and `summary`, plus a `tags` array of strings. Treat IDs as opaque strings. The seed records use short IDs and newly created records use UUIDs.

| Endpoint | Request | Success response |
| --- | --- | --- |
| `GET /datasets` | No body | `200` with an array in catalogue order. An empty catalogue returns `[]`. |
| `POST /datasets` | JSON object containing exactly `name`, `owner` and `description` | `201` with a `dataset` object. A curation warning, when present, is a sibling of `dataset`. Duplicate names are accepted. |
| `DELETE /datasets/:id` | Dataset ID in the path | `200` with the removed ID, for example `{"id":"1"}`. Repeating the delete returns `404`. |

For example, this request creates a dataset and supplies an ID you can look up in the backend logs:

```sh
curl -i http://127.0.0.1:3000/datasets \
  -H 'Content-Type: application/json' \
  -H 'X-Request-ID: catalogue-demo-01' \
  -d '{"name":"Trade Confirmations","owner":"Middle Office","description":"Daily export of confirmed trades."}'
```

Express echoes `X-Request-ID` on success and error responses. It generates a UUID when the header is missing or invalid. Valid IDs contain 1–128 ASCII letters, digits, dots, underscores or hyphens. The same ID appears as `requestId` in operation logs and travels to OpenAI as `X-Client-Request-Id`.

### Validation and error codes

All three input fields must be non-blank strings. The backend trims them before saving. Names and owners must contain at least one letter or number and allow Unicode letters, combining marks, numbers, spaces and these symbols: `& - _ . , ' ’ ( ) /`. Descriptions allow prose punctuation (including `+` and `:`), tabs and line breaks. Unsupported control characters cause a validation error. [Validation rules](backend/src/datasets/dataset.validation.js)

| HTTP status | Response code | When it occurs |
| --- | --- | --- |
| `400` | `validation_error` | Malformed JSON, a body of the wrong shape, unexpected fields or invalid field values. Field-specific failures include a `field_errors` object. |
| Parser-generated `4xx` | `invalid_request` | Express cannot read the request body, for example when a JSON payload exceeds the parser limit (`413`). |
| `404` | `dataset_not_found` | The ID passed to DELETE is missing from the catalogue. |
| `500` | `internal_error` | An unexpected server error occurs, including a failed repository read, write or deletion. |

For example, submitting a blank owner with valid name and description returns HTTP `400`:

```json
{
  "code": "validation_error",
  "message": "Check the dataset details.",
  "field_errors": { "owner": "Enter a non-blank dataset owner." }
}
```

### Curation warnings on a successful save

| HTTP status | `warning.code` | What the client receives |
| --- | --- | --- |
| `201` | `curation_fallback` | The live attempt failed. The dataset contains locally generated curation and the message “Dataset saved using local curation.” |
| `201` | `curation_unavailable` | Curation could not produce a usable result. The dataset has `tags: []` and `summary: ""`, with the message “Dataset saved. Tags and summary are unavailable.” |

If a create returns `201` with a warning, the record already exists. Retrying the POST creates another record. To diagnose the original attempt, use the response’s request ID to find its `curation_fallback` log. For example, `upstreamStatus: 429` is the provider’s HTTP status and `http_request.status: 201` is the catalogue’s response to the client. [Express routes](backend/src/datasets/dataset.routes.js) · [API tests](backend/test/datasets.api.test.js)

## Architecture decisions and trade-offs

| Decision | Why it fits this assessment | Trade-off |
| --- | --- | --- |
| Express app factory and separate listener | Routes translate HTTP. The registration service coordinates curation and saving. Tests can inject a failing curator or repository into a fresh app. | The app explicitly owns request validation and error mapping. |
| One in-memory repository per app | Reviewers get a repeatable starting state. A successful POST writes once, after curation, so GET immediately reflects the returned record. | Data lasts for one process lifetime. Multiple server workers would have independent catalogues. |
| Shared tag vocabulary and two curators | Both paths return known tags in stable order. Unknown descriptions can legitimately have zero tags. The original description remains available alongside the summary. | Keyword coverage depends on maintained rules. The live model may select a different subset of allowed tags. |
| Page-scoped React Context | One provider owns the browser’s dataset snapshot. Functional updates append a confirmed save or remove a confirmed delete, even when responses overlap. | An open page reflects its own confirmed operations. Other clients’ changes become visible on reload. |

**Follow a save through the code.** The form owns draft inputs, pending state and validation feedback. The provider calls the API client. Express validates the JSON, calls the curator, and saves through the repository. On `201`, the provider appends the returned record and the form displays any warning. Failed saves preserve the draft. Delete errors stay beside the affected row. [Frontend feature](frontend/src/features/catalogue) · [Express routes](backend/src/datasets/dataset.routes.js) · [Registration service](backend/src/datasets/dataset.service.js)

### Components and dependencies

```mermaid
flowchart LR
  UI[React page and dialogs] --> Context[CatalogueProvider]
  Context --> Client[Dataset API client]
  Client -->|HTTP| Router[Express dataset router]
  Router -->|GET and DELETE| Repo[In-memory repository]
  Router -->|POST| Validate[Metadata validation]
  Validate --> Service[Registration service]
  Service --> Curator[Dataset curator]
  Curator -->|Configured key| OpenAI[OpenAI Responses API]
  Curator -->|Offline or fallback| Local[Local keyword rules]
  Service -->|One write after curation| Repo
```

| Framework or dependency | Responsibility | Design trade-off |
| --- | --- | --- |
| React 19 and React DOM | Render the catalogue and native dialogs. Context shares the list. Each form or row owns its pending state and errors. | Local state keeps independent row actions usable. Each mutation must update the latest shared snapshot to handle overlapping requests. |
| Vite 8 and the React plugin | Serve the UI locally, proxy relative API paths, and produce the static frontend bundle. | The proxy simplifies local setup. A deployed frontend needs its host or reverse proxy to route dataset requests to Express. |
| Node.js and Express 5 | A small JavaScript service handles three REST routes. An app factory wires up a repository and curator for each instance. The assessment permits Express and lists FastAPI as a preference. | Using JavaScript on both sides simplifies maintenance. The server owns the runtime validation and response contract. |
| Node fetch and the OpenAI Responses API | The curator requests structured output with an abortable timeout. Only the description is sent as dataset input. | One bounded attempt limits waiting during a save. The fallback can complete offline, with less coverage for unfamiliar terminology. |
| Node test runner and Supertest | Unit tests exercise curation. HTTP integration tests submit real requests to an app with replaceable storage and curator dependencies. | Simulated failures are repeatable and free to run. Provider access and browser behaviour need separate checks. |

The feature directory separates components, Context, the consuming hook and the HTTP client. The backend separates the listener, routing, validation, service, curation rules and repository. Dependency versions and scripts are recorded per package. [Frontend package](frontend/package.json) · [Backend package](backend/package.json) · [Source map](docs/ontology/systemPatterns.md)

## Curation configuration

With a server-side `OPENAI_API_KEY` in the environment, start the backend without the empty-key override. The backend sends the **description** to the Responses API and requests structured tags and a one-sentence summary. Live calls are metered. Keep the key in the backend process environment.

| Setting | Default behaviour |
| --- | --- |
| `OPENAI_MODEL` | Uses `gpt-6-luna` when a key is present. |
| `OPENAI_TIMEOUT_MS` | Allows 5000 ms for one attempt. A timeout, refusal, failed request or invalid output triggers local curation. |
| No API key | Uses keyword matching and the first meaningful sentence of the description. No provider request or fallback warning. |

A successful fallback returns `curation_fallback`. If the service cannot obtain usable curation, it returns `curation_unavailable`. Both warnings describe the create operation and accompany the saved record. [Curator](backend/src/datasets/dataset.curator.js) · [Vocabulary and aliases](backend/src/datasets/dataset.curation-rules.js)

## Tests and verification

```sh
npm --prefix backend test
npm --prefix frontend run build
```

Verified from a clean export of application revision `e1f2ca4` with both lockfile installs. All **24 backend tests passed** and Vite built the production bundle. The HTTP tests cover validation before storage, create/read-back, curation degradation, delete and repository errors. Curator tests simulate provider responses. Live OpenAI access was not exercised.

Local Chrome checks against the clean frontend verified seeded data through the proxy, loading, empty state, failed load and retry. Registration and deletion checks used isolated Express catalogues and controlled responses for delays, failures and warnings. They covered the fourth-row save, preserved drafts, confirmation and cancellation, focus after deletion, and overlapping mutations in both completion orders. These browser checks used an external test harness. The walkthrough above is the reproducible manual UI check.

## Production considerations

- **Persistence and scale.** A shared database would preserve records across restarts and support multiple workers. Keep storage behind the repository and introduce pagination as the catalogue grows.
- **Reliability.** Measure provider latency, fallback frequency and write failures. If synchronous curation dominates response time, a background job would need durable job state, idempotent processing and a way for clients to observe completion.
- **Security.** Before exposing the service to multiple users, add authentication and authorisation for mutations, assess which metadata can be sent to a provider, manage secrets centrally and set rate and spending limits.
- **Maintainability.** Keep provider rules and vocabulary independently testable. Run API tests, browser regression checks and the frontend build in CI.

The [FDD](docs/data-catalogue-fdd.md) contains the original fixtures and assessment checklist. The [story index](docs/stories/README.md) maps review criteria to increments.

## AI development skills

The repository includes four skills for contributors using a coding agent. Invoke a skill by name in a task, for example `$review-change` with the branch or diff to review. Both agent instruction files point to the shared engineering rules. [AGENTS.md](AGENTS.md) · [CLAUDE.md](CLAUDE.md) · [Engineering rules](engineering.rules.md)

| Skill | When to use it |
| --- | --- |
| [define-feature](.agents/skills/define-feature/SKILL.md) | Turn a requirement into a brief with scope, decisions, assumptions and observable acceptance criteria. |
| [build-feature](.agents/skills/build-feature/SKILL.md) | Implement one agreed increment using repository patterns and verify it against its acceptance criteria. |
| [review-change](.agents/skills/review-change/SKILL.md) | Review a diff or commit for correctness, security, reliability, unnecessary complexity and gaps in verification. |
| [generate-repository-ontology](.agents/skills/generate-repository-ontology/SKILL.md) | Refresh the source-backed repository guide as components and dependencies change. |
