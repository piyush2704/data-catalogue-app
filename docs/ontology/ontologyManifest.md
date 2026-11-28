# Ontology manifest

**Baseline** Local main at `5d00a7039edf46c5e0327bc11f6803ea622a8882`, the Story 04 merge. Scope includes backend source, package configuration, tests, the assessment FDD, implementation plan, and eight stories. Repository-specific change guidance comes from [AGENTS.md](../../AGENTS.md) and [engineering rules](../../engineering.rules.md).

**Implementation evidence** The [router](../../backend/src/datasets/dataset.routes.js) and [API tests](../../backend/test/datasets.api.test.js) cover Stories 01, 03, and 04. The [curator](../../backend/src/datasets/dataset.curator.js) and [curator tests](../../backend/test/dataset.curator.test.js) cover Story 02. The story files still carry Planned labels, while the source baseline contains these four backend increments.

**Design discrepancy** Story 02 describes OpenAI generating only a summary. The implementation requests both tags and summary and normalizes provider tags against the shared vocabulary. The two paths may select different allowed tags. The revised implementation plan records this decision. [Story 02](../stories/02-curate-metadata.md) · [Plan](../implementation-plan.md) · [Normalization](../../backend/src/datasets/dataset.curation-rules.js)

**Evidence limits** The FDD describes a React page and production evolution. The inspected checkout contains the backend and planning documents. Stories 05–08 describe future UI and submission work. Curator tests mock the provider, so their results establish fallback and response handling only for the exercised inputs. Live provider availability, production deployment, and browser behaviour require separate verification. [FDD](../data-catalogue-fdd.md) · [Story index](../stories/README.md) · [Test doubles](../../backend/test/dataset.curator.test.js)
