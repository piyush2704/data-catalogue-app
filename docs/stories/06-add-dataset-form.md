# 06 · Register datasets from the page

**Status** Planned

**Dependencies** Stories 03 and 05

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a contributor, I can add a dataset and tell whether curation succeeded.

## Scope

Add the labelled registration form, field-level validation, pending state, and create integration.

## Acceptance criteria

- Blank name or description shows an associated inline error. The form works by keyboard.
- A pending POST gives visible feedback and disables repeat submission. The Trade Confirmations payload produces a fourth visible entry without reload.
- A saved-with-warning response adds the record and shows the curation warning. A failed request preserves the draft and displays feedback.
- The form owns its draft and field errors. The page updates the catalogue from the saved record returned by the API client. A keyboard check covers labelled inputs, inline errors, and perceivable pending and warning feedback.
