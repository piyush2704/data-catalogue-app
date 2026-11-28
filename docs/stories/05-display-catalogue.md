# 05 · Load and display the catalogue page

**Status** Planned

**Dependencies** Story 01

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a reviewer, I can open the page and inspect the seeded metadata.

## Scope

Set up the React page, list, API client, and local development proxy. Render the fields requested in the brief.

## Acceptance criteria

- Opening the page against a fresh backend shows all three names, owners, tags, and summaries.
- A pending GET, empty response, and failed GET each have distinct feedback. Retrying a failed load can display the recovered catalogue.
- The browser calls the API through the client module. The running frontend and backend are verified together.
- The page coordinates state, the list renders dataset rows, and the client owns HTTP calls. Loading and error feedback are available to assistive technology.
