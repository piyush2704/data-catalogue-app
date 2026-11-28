# 01 · Serve the seeded catalogue

**Status** Planned

**Dependencies** None

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a reviewer, I can start the backend and retrieve the supplied catalogue.

## Scope

Create the Express app, separate server entry point, dataset shape, and in-memory repository with the three original records. Seed once per app instance and expose `GET /datasets`.

## Acceptance criteria

- A fresh app returns `200` and the three assessment records, including their original IDs, descriptions, tags, and summaries, in fixture order.
- Two successive GETs return the same records. A fresh app instance starts with fresh seed data.
- The backend can be started locally and the API test exercises the real GET route.
- The GET route handles HTTP and delegates catalogue access to the repository. The fixture data, route, and storage responsibilities are easy to locate.
