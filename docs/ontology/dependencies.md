# Dependencies

| Caller → dependency | Purpose and failure behaviour |
| --- | --- |
| Dataset curator → OpenAI Responses API | With a configured key, the backend sends the description and tag schema in one fetch request with a timeout. A timeout, refusal, unsuccessful HTTP response, or unusable output triggers local curation. A successful fallback includes `curation_fallback`. [Request and fallback](../../backend/src/datasets/dataset.curator.js) |
| Local curator → vocabulary and sentence segmentation | The local path runs without credentials. Unknown topics can yield an empty tag array and a valid summary. Provider outputs are filtered against the same vocabulary. [Tag rules](../../backend/src/datasets/dataset.curation-rules.js) · [Tests](../../backend/test/dataset.curator.test.js) |
| Registration service → curator and repository | If the curator throws or returns invalid fields, the service saves empty tags and summary and returns `curation_unavailable`. A successful create response follows the repository write. [Service](../../backend/src/datasets/dataset.service.js) |
| Router and service → app-local storage | Each repository starts with cloned fixtures. Separate processes have separate catalogues, and restarting restores the seeds. An unexpected read, write, or delete failure reaches the generic HTTP 500 handler. [Repository](../../backend/src/datasets/dataset.repository.js) · [HTTP tests](../../backend/test/datasets.api.test.js) |

The browser service sends relative GET, POST, and DELETE requests to Express through Vite’s development proxy. A failed load exposes Retry. The create client passes server field errors to the form. The delete action reports a failed response beside its row. The browser receives curation results and warnings from the create endpoint. [API client](../../frontend/src/features/catalogue/services/datasetService.js) · [Proxy](../../frontend/vite.config.js) · [Frontend implementation plan](../implementation-plan.md)
