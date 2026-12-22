# Assembly line: Software Requirements Specification (ISO/IEC/IEEE 29148)

Gate 1 (SPECIFY), in progress. No code. Root `.spec-engine/` files stay blank (master template), so this product's spec lives here.
What and why only. Items marked `U-nn` are `[UNRESOLVED]`: only the owner answers them.

## 1. Introduction
- **Product:** the assembly line, the build part of Spec Engine (layer 4 in README).
- **Purpose (confirmed):** builds `ASSEMBLY_LINE` products from approved specs. Scripts first, AI only where a script cannot do the job, cheap models for coding (about 80% of the work).
- **Home (confirmed):** `rutkala/spec-engine-template`; version 1 must work on all of the owner's public repos (U-01, answered 2026-12-22).
- **Product types (v1):** web apps only (U-02, answered 2026-12-22).
- **Out of scope (v1):** private repos, other product types.

## 2. Overall description
### 2.3 Users
- Owner (Radek): answers questions, approves gates, takes `for-architect` tickets with the architect.
- Owner's agents (Muse, live testers): their items may be built without the owner's approval (U-03, answered 2026-12-22).
- Anyone else: the line does not start building their items.

### 2.5 Constraints (confirmed)
- Coding uses the Gemini API free tier, called from GitHub Actions. No paid usage.
- Live testing is done by Antigravity scheduled agents.
- Nothing is in production yet.

### 2.7 Confirmed rules
- Every new ask expands into a full module/feature with its own backlog. It is never shrunk.
- No assumptions: open points become atomic questions with options.
- The backlog file is turned into GitHub Issues by a script, in a strict format.
- The line merges changes that pass checks without the owner, except changes to sensitive files (rules, workflows, secrets, changed or deleted existing tests and test settings, stored data formats, release settings), which wait for the owner; new tests merge (U-06 and U-13, answered 2026-12-22).
- A merged change goes to a preview copy first and is released to live automatically if browser checks pass (U-07, answered 2026-12-22).
- If browser checks fail on the preview, the merged change is undone automatically and its ticket is retried (U-18, answered 2026-12-22).
- Only one ticket per repo is in work at a time (U-05, answered 2026-12-22).
- While a ticket waits for the owner, the line continues with tickets that do not depend on it (U-09, answered 2026-12-22).
- The owner gets a GitHub notification each time something needs them (U-10, answered 2026-12-22).
- When the free quota runs out, the line waits and resumes by itself, without a notification (U-11, answered 2026-12-22).
- The owner can pause one repo, and can stop the whole line with one action (U-12, answered 2026-12-22).
- Existing issues become ready for the line after the audit of their area (U-16, answered 2026-12-22).
- The line itself turns a tester's finding into a ready ticket, without the owner (U-15, answered 2026-12-22).
- A ticket starts only after script checks (strict format, blocking tickets closed, named files exist, traces to a spec requirement) and one AI check against the spec (U-04, answered 2026-12-22).
- The owner sees ticket status and history of all repos on one GitHub Project board (U-14, answered 2026-12-22).
- After two rejections a ticket is labelled `for-architect` and leaves the line. Only a failed AI review or a failed preview check counts as a rejection; the coder may fix other failed checks first (U-08, answered 2026-12-22).
- The coder gets three tries to fix failed checks; after that the ticket stops and goes to the owner and architect (U-19, answered 2026-12-22).

## 3. Open items
| Id | [UNRESOLVED] point |
| :--- | :--- |
| U-17 | What must be shown for version 1 to count as done |

The list grows as answers raise new points. Gate 2 stays locked until it is empty and the owner approves.

## 4. Inputs to Gate 2 (not requirements)
The flow review (`flow-vs-official-sources.md`, project files): stages 0-6 and corrections C1-C10.
