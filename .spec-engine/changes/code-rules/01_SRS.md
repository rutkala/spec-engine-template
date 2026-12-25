# Code rules for the assembly line: requirements

Gate 1 (SPECIFY), proposed, not approved.
Owner, 25 Dec 2026: the model must not write code as it likes; define the boundaries and clean code rules,
because better rules allow a cheaper model.

## Already covered
| What | Where |
| :--- | :--- |
| The coder may only touch files the ticket lists | RUN-002 (planned) |
| Repo tests, types and lint run without secrets; three fix tries | CHK-001, CHK-002 (planned) |
| Licence, personal data and secret scan | CHK-003 (planned) |
| AI review against the ticket | REV-001 (planned) |
| Rule, workflow and test changes wait for the owner | FR-009 |

Nothing yet says what good code is, and the coder gets no rules.

## Requirements (proposed)
- **CR-001** Each product repo holds its code rules under `.assembly/`. Changing them waits for the owner.
- **CR-002** A rule that a script can check is checked by a script before review. A failure goes back to the coder (FR-006).
- **CR-003** The script checks at least: lint, type check, size and complexity of new units, which folders may
  import which, and no new dependency without the owner.
- **CR-004** A rule no script can check is written in one short file that the coder and the reviewer get with every ticket.
- **CR-005** A repo without these checks is not ready for the line.
- **CR-006** The pilot records, per model, how many tickets pass the checks on the first try and after fixes.

## Limits
Rules catch shape and structure. They do not catch wrong logic; scenario checks and data checks do that.

## Open points
| Id | Question |
| :--- | :--- |
| CR-Q1 | Do the rules apply only to new and changed code, or must existing code pass first? |
| CR-Q2 | What size and complexity limits? To be proposed from measurements of the three repos. |

## What the repos check today (observed 25 Dec 2026)
| Repo | Today |
| :--- | :--- |
| zohelo-data | ruff, sqlfluff, own repository checks. No type check, size limit or import rules. |
| zohelo-bi | eslint (recommended), TypeScript check. No size limit or import rules. |
| zohelo | TypeScript check only. No linter. |
