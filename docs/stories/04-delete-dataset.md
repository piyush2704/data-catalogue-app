# 04 · Delete a dataset through the API

**Status** Planned

**Dependencies** Story 01

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a contributor, I can remove a dataset from the catalogue.

## Scope

Add `DELETE /datasets/{id}` and repository deletion by ID.

## Acceptance criteria

- Deleting ID `1` returns `200` with that ID. The next GET omits it and retains the other entries.
- Repeating the deletion or supplying an unknown ID returns `404` in the agreed error shape.
- Removing every record leaves GET returning `200` with an empty array.
- An unknown ID produces a readable error in the same response format used by the create route. The request leaves other records intact.
