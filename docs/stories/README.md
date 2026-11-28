# Data Catalogue Implementation Stories

All stories are planned. Start with Story 01. Story 02 can proceed independently. Stories 04 and 05 can start after Story 01. Complete Story 08 after the API and UI are integrated.

| Story | Depends on |
| --- | --- |
| [01 · Serve the seeded catalogue](01-seeded-catalogue.md) | None |
| [02 · Generate tags and summary from metadata](02-curate-metadata.md) | None. Use the FDD dataset fields. |
| [03 · Register and curate a dataset](03-create-dataset.md) | Stories 01 and 02 |
| [04 · Delete a dataset through the API](04-delete-dataset.md) | Story 01 |
| [05 · Load and display the catalogue page](05-display-catalogue.md) | Story 01 |
| [06 · Register datasets from the page](06-add-dataset-form.md) | Stories 03 and 05 |
| [07 · Delete datasets from the page](07-delete-from-page.md) | Stories 04 and 05 |
| [08 · Verify and document the submission](08-verify-submission.md) | Stories 01–07 |

## Assessment coverage

Use this map during implementation and review. For each story, retain the test or manual check that demonstrates the relevant criterion.

| What the assessment reviews | Where it is covered |
| --- | --- |
| API design, status codes, consistent responses, and clear errors | [01](01-seeded-catalogue.md), [03](03-create-dataset.md), [04](04-delete-dataset.md) |
| Backend module layout and separation of HTTP, business logic, and data access | [01](01-seeded-catalogue.md), [03](03-create-dataset.md), [04](04-delete-dataset.md) |
| Validation before processing and graceful handling of missing records or failed curation | [03](03-create-dataset.md), [04](04-delete-dataset.md), [06](06-add-dataset-form.md) |
| Frontend component boundaries, API client, and state updates without a reload | [05](05-display-catalogue.md), [06](06-add-dataset-form.md), [07](07-delete-from-page.md) |
| Loading and error feedback, labels, descriptive buttons, and keyboard access | [05](05-display-catalogue.md), [06](06-add-dataset-form.md), [07](07-delete-from-page.md) |
| Input-sensitive curation, structured output, and successful save with a visible warning on curation failure | [02](02-curate-metadata.md), [03](03-create-dataset.md), [06](06-add-dataset-form.md) |
| Supplied API and browser checklist, reproducible local setup, and interview walkthrough | [08](08-verify-submission.md) |

If the design switches to a live LLM, extend Stories 02 and 03 to verify a deliberate prompt grounded in the dataset description, a structured tag array and single-sentence summary, malformed-output handling, and the same save-with-warning behaviour.
