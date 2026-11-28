# 02 · Generate tags and summary from metadata

**Status** Planned

**Dependencies** None. Use the FDD dataset fields.

[Feature design](../data-catalogue-fdd.md)

## User outcome

As a contributor, I get consistent tags and a concise summary grounded in my dataset description. The catalogue remains usable when live curation is unavailable or unconfigured.

## Scope

Implement a standalone curator under `backend/src/datasets/`. It accepts dataset metadata and returns a tag array, a summary, and an optional fallback warning. The submitted description remains the source text. The summary is a separate field.

- **`dataset.curation-rules.js`** owns the canonical tag vocabulary, aliases, and output order. Match words and phrases case-insensitively. Map `trade`, `trades`, and `trade confirmations` to `trading`, and `settlement` to `settlements`. Emit each canonical tag once in configured order.
- **`dataset.curator.js`** applies the keyword rules in every mode, so tags stay the same whether the summary comes from OpenAI or the local fallback. The local summary uses the first meaningful sentence of the description.
- **Optional OpenAI summary** uses the Responses API from the backend when `OPENAI_API_KEY` is configured. Request structured output containing a single-sentence summary and validate that it is a non-blank string. Send only the description needed for summarisation. Keep credentials out of the frontend, repository, and test fixtures.

## Fallback behaviour

| Situation | Curator result |
| --- | --- |
| OpenAI is unconfigured | Return canonical tags and the local summary without a warning. |
| OpenAI returns a usable summary within the timeout | Return canonical tags and the OpenAI summary. |
| OpenAI times out, returns an error or refusal, or produces unusable output | Return canonical tags and the local summary with a warning indicating local curation was used. |
| Neither summary path succeeds | Report curation failure to the caller. |

[Story 03](03-create-dataset.md) owns the POST endpoint and persistence. It maps a successful local fallback to a saved record with a warning. If curation fails entirely, it saves the dataset with empty curation fields and returns the unavailable warning. The original description is saved separately from the summary.

## Acceptance criteria

- Trade Confirmations produces relevant `trading`, `finance`, `settlements`, and `daily` tags. Repeated or mixed-case aliases emit each tag once in stable order. An unrelated description produces different relevant tags.
- The same input produces identical tags when OpenAI succeeds, when OpenAI falls back, and when live curation is off. With live curation off, repeated calls also return the same summary.
- A description with no matching keywords returns an empty tag array and a usable one-sentence summary.
- A usable OpenAI summary is accepted. A timeout, provider error, refusal, or malformed or blank output uses the local summary and reports the fallback. Missing credentials use the local summary without a warning.
- Unit tests cover the rules, both summary paths, and the fallback using a mocked OpenAI client. The tests run without credentials or live API calls.
