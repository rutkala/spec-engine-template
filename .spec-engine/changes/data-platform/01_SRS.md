# Assembly line for data platforms: requirements (change to `../assembly-line/01_SRS.md`)

Gate 1 (SPECIFY), in progress. What and why only. Requirements of the assembly line not named here stay as they are.
`DP-U-nn` marks an open point that only the owner answers.

## 1. Purpose
The line also builds data platforms, not only web apps, so that the zohelo data platform backlog can be built by it
(owner, 23 Dec 2026). The line's own coder writes the code (FR-005 unchanged); the architect designs and builds the
line and writes no product code (owner, 23 Dec 2026).

## 2. Changes to the approved requirements
- **Scope (replaces "web apps only", U-02):** public web apps and data platforms.
- **Preview for a data change (extends FR-010):** the change is proven on a separate test storage before it merges.
  Code the coder wrote never runs where it can reach production data or production credentials (owner, 24 Dec 2026).

## 3. New functional requirements
**DFR-001 Separate test storage.** A data change runs against test storage only. Edge: if the test storage is not
available, the ticket waits; it is never proven against production instead.
**DFR-002 Scenario checks.** Each scenario of a ticket has an automatic check that the line runs before review
(owner, 24 Dec 2026: small tests come back for this).
**DFR-003 Data checks before merge.** The data quality checks that a production build runs also run before merge.
Reason: on 24 Dec 2026 a production build failed on a check that nothing ran earlier.
**DFR-004 Cost stop.** The line's runs count against the platform's storage request limit and stop where the
platform stops (owner, 23 Dec 2026: 900,000 per cycle).
**DFR-005 Test data.** The test storage holds a small fixed sample for each source, so the same change is always checked against the same input (owner, 24 Dec 2026). Known limit: a source that changes its format is not caught before production.
**DFR-006 Release of a data change.** `[DP-U-02]`
**DFR-007 Tickets with no code** (run a job, change a setting; 9 of the 61 proposed zohelo tickets). `[DP-U-03]`
**DFR-008 Undo.** Reverting code does not restore data that a change already deleted or rewrote. `[DP-U-04]`

## 4. Open items

| Id | Question | Options |
| :--- | :--- | :--- |
| DP-U-02 | What happens in production after a data change merges? | A) the next scheduled run uses it and the line reverts if that run fails; B) the line runs the affected source at once; C) it waits for the owner |
| DP-U-03 | Who does a ticket with no code? | A) the line, after the owner approves; B) the line by itself when nothing is deleted; C) the owner |
| DP-U-04 | May a change that deletes or rewrites stored data merge alone? | A) no, it waits for the owner; B) yes, when a restore was tried on test storage; C) yes |
