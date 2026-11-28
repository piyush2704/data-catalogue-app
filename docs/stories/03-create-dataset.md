# 03 · Register and curate a dataset

**Status** Planned

**Dependencies** Stories 01 and 02

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a contributor, I can register a dataset and still save it when curation is unavailable.

## Scope

Add `POST /datasets` to the Express router, along with the service and repository create operation. Use Express JSON parsing, explicit body validation, and error middleware to implement the FDD error format. Return the FDD warning when curation fails.

## Acceptance criteria

- Valid metadata returns `201` with a unique ID and populated curation. The next GET includes the saved record.
- Missing name and description are tested independently. Missing owner, blank or non-string values, and malformed JSON also return `400` under the proposed contract. Invalid requests leave the store unchanged.
- A throwing curator and malformed curator output each result in one saved record, empty curation fields, and a `201` warning. API tests read the saved record back.
- Request validation runs before curation or storage. A test checks that invalid metadata leaves both the curator uncalled and the repository unchanged.
- The route handles HTTP response mapping, the service coordinates curation and saving, and the repository manages records. Validation errors have a descriptive message and use the FDD error shape.
