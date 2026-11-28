# 07 · Delete datasets from the page

**Status** Planned

**Dependencies** Stories 04 and 05

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a contributor, I can remove a row and see whether the action succeeded.

## Scope

Wire the row delete control to the API client and apply results to the current catalogue state.

## Acceptance criteria

- Each button identifies its dataset and can be operated by keyboard. While a delete is pending, only the affected row action is disabled.
- Success removes the row without reload and preserves usable keyboard focus. Failure keeps the row and provides readable feedback.
- If create and delete replies arrive in either order, the list retains both successful changes. Verify this once the registration story is integrated.
- Verify the delete action uses the shared API client and that keyboard users can identify the affected dataset and discover failure feedback.
