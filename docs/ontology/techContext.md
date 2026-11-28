# Technical context

The backend uses Node.js ES modules, Express 5, the Node test runner, and Supertest. From the repository root, install with `npm ci --prefix backend`, start with `npm --prefix backend start`, and verify with `npm --prefix backend test`. The server reads `PORT` and defaults to 3000. [Package scripts](../../backend/package.json) · [Lockfile](../../backend/package-lock.json) · [Listener](../../backend/src/server.js)

| HTTP request | Contract |
| --- | --- |
| GET /datasets | 200 with an array of records. Each has id, name, owner, description, tags, and summary. |
| POST /datasets | Accepts exactly name, owner, and description as non-blank strings. Returns 201 with a dataset and optional warning. |
| DELETE /datasets/:id | 200 with the deleted id, or 404 with code `dataset_not_found`. |

Names and owners must contain a letter or number and pass the label character rule. In particular, plus and colon are rejected in these fields and allowed in prose. Validation trims field boundaries, preserves internal spaces, and rejects unsupported control characters in descriptions. Invalid metadata and malformed JSON return 400 with `validation_error`. Field-specific failures can include `field_errors`. Unexpected server failures use 500 with `internal_error`. [Validator](../../backend/src/datasets/dataset.validation.js) · [Routes](../../backend/src/datasets/dataset.routes.js) · [Error middleware](../../backend/src/app.js) · [Contract tests](../../backend/test/datasets.api.test.js)

Curation configuration lives in the [curator factory](../../backend/src/datasets/dataset.curator.js). An unset or empty `OPENAI_API_KEY` selects local mode. Live calls use `OPENAI_MODEL` (default `gpt-6-luna`) and `OPENAI_TIMEOUT_MS` (default 5000). [Provider failure tests](../../backend/test/dataset.curator.test.js)

## Frontend development

From the repo root, install with `npm ci --prefix frontend` and run `npm --prefix frontend run dev` alongside Express. Vite forwards `/datasets` to `http://127.0.0.1:3000` by default. Set `API_ORIGIN` when the backend listens elsewhere. Run `npm --prefix frontend run build` for a production bundle. The frontend package defines dev and build scripts. [Package scripts](../../frontend/package.json) · [Vite configuration](../../frontend/vite.config.js) · [React entry point](../../frontend/src/main.jsx)
