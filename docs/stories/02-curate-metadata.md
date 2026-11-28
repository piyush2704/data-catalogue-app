# 02 · Generate tags and summary from metadata

**Status** Planned

**Dependencies** None. Use the FDD dataset fields.

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a contributor, I see curation that reflects the dataset I describe.

## Scope

Implement the local deterministic curator as a separately callable module. Use case-insensitive keyword and phrase rules, stable deduplicated tag ordering, and a summary grounded in the input.

## Acceptance criteria

- Trade Confirmations produces relevant trading, finance, settlement, and cadence tags and a relevant summary.
- An unrelated description produces different, relevant curation. A description with no known keywords still produces a usable summary.
- Repeated calls with identical input yield identical structured output. Unit checks cover these cases.
- Tests demonstrate that tags and the summary are derived from the supplied metadata. Returned tags are a string array and the summary is a single sentence.
