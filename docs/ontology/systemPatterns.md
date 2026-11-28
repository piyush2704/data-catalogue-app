# System patterns

The process entry point starts the listener. The app factory constructs a fresh repository and curator per app by default, accepts replacements for testing, mounts the dataset router, and installs error middleware. [server.js](../../backend/src/server.js) · [createApp](../../backend/src/app.js)

| Flow | Ownership and sequence |
| --- | --- |
| List | The router calls `repository.list()`. The repository returns a deep copy of its ordered array. [Routes](../../backend/src/datasets/dataset.routes.js) · [Repository](../../backend/src/datasets/dataset.repository.js) |
| Register | The route parses JSON and calls `validateDataset`. Only validated metadata reaches `registerDataset`, which awaits curation, checks the result, assigns a UUID and calls the repository once. Warnings appear on the response envelope. [Validation](../../backend/src/datasets/dataset.validation.js) · [Service](../../backend/src/datasets/dataset.service.js) |
| Curate | The curator receives the description. Local mode matches words and phrases and extracts the first sentence. Live mode requests both fields and normalizes accepted tag labels. The ordered vocabulary controls casing, deduplication, and display order. [Curator](../../backend/src/datasets/dataset.curator.js) · [Rules and aliases](../../backend/src/datasets/dataset.curation-rules.js) |
| Delete | The route passes the string ID to `repository.remove`. Its boolean result distinguishes successful deletion from an absent ID. The repository preserves the relative order of the other records. [Routes](../../backend/src/datasets/dataset.routes.js) · [Repository](../../backend/src/datasets/dataset.repository.js) |

Storage errors propagate to the app middleware because the repository write is outside the service’s curation recovery block. A failed write therefore cannot produce a successful-save warning. [Registration service](../../backend/src/datasets/dataset.service.js) · [Failure tests](../../backend/test/datasets.api.test.js)
