# Dependencies

| Caller → dependency | Purpose and failure behaviour |
| --- | --- |
| Dataset curator → OpenAI Responses API | With a configured key, the backend sends the description and tag schema in one fetch request with a timeout. A timeout, refusal, unsuccessful HTTP response, or unusable output triggers local curation. A successful fallback includes `curation_fallback`. [Request and fallback](../../backend/src/datasets/dataset.curator.js) |
| Local curator → vocabulary and sentence segmentation | The local path runs without credentials. Unknown topics can yield an empty tag array and a valid summary. Provider outputs are filtered against the same vocabulary. [Tag rules](../../backend/src/datasets/dataset.curation-rules.js) · [Tests](../../backend/test/dataset.curator.test.js) |
| Registration service → curator and repository | If the curator throws or returns invalid fields, the service saves empty tags and summary and returns `curation_unavailable`. A successful create response follows the repository write. [Service](../../backend/src/datasets/dataset.service.js) |
| Router and service → app-local storage | Each repository starts with cloned fixtures. Separate processes have separate catalogues, and restarting restores the seeds. An unexpected read, write, or delete failure reaches the generic HTTP 500 handler. [Repository](../../backend/src/datasets/dataset.repository.js) · [HTTP tests](../../backend/test/datasets.api.test.js) |

The planned browser client will depend on the HTTP contract. The FDD describes a development proxy, and Stories 05–07 own the list, registration, and deletion interactions. [FDD](../data-catalogue-fdd.md) · [Story dependencies](../stories/README.md)
