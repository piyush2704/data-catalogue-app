# Product context

A contributor registers dataset metadata so other readers can identify its owner and understand its contents. The submitted description and the generated summary are separate fields. Duplicate names are allowed, so clients identify records by their string IDs. A reviewer can start with Customer Transactions, Product Inventory, and Employee Directory already curated. [FDD and sample payload](../data-catalogue-fdd.md) · [Seed records](../../backend/src/datasets/dataset.fixtures.js) · [API tests](../../backend/test/datasets.api.test.js)

| Story | Outcome in the inspected checkout |
| --- | --- |
| [01 · List](../stories/01-seeded-catalogue.md) | A fresh app serves the three fixtures in insertion order. |
| [02 · Curate](../stories/02-curate-metadata.md) | A description produces canonical tags and a one-sentence summary through live or local curation. See the [design discrepancy](ontologyManifest.md). |
| [03 · Register](../stories/03-create-dataset.md) | Valid metadata is saved once, including when curation fails. A warning accompanies degraded results. |
| [04 · Delete](../stories/04-delete-dataset.md) | Removing a record affects subsequent reads. Deleting the last record leaves an empty catalogue until restart or creation. |
| [05 · Display](../stories/05-display-catalogue.md) | React displays the catalogue with loading, empty, error, and retry states. [Page](../../frontend/src/features/catalogue/components/CataloguePage.jsx) |
| [06 · Add form](../stories/06-add-dataset-form.md) | Add dataset opens a registration dialog. Success updates the list and displays any warning. Failed submissions retain the draft. [Form](../../frontend/src/features/catalogue/components/DatasetForm.jsx) |
| [07 · Delete from page](../stories/07-delete-from-page.md) | Each row opens a named confirmation dialog. Cancel or Escape dismisses it. Confirmation deletes by ID and removes the row after success. [List and delete action](../../frontend/src/features/catalogue/components/DatasetList.jsx) |
| [08 · Submission](../stories/08-verify-submission.md) | Planned clean-setup verification, local-run README, and reviewer walkthrough. |
