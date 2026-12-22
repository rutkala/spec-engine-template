# Assembly line: Software Requirements Specification (ISO/IEC/IEEE 29148)

Gate 1 (SPECIFY), complete, approved by the owner 2026-12-22. No code. Root `.spec-engine/` files stay blank (master template), so this product's spec lives here.
What and why only. `U-nn` marks an `[UNRESOLVED]` point that only the owner answers. `(U-nn)` after a statement names the answer it comes from (all dated 2026-12-22).

## 1. Introduction
### 1.1 Purpose
- **Product:** the assembly line, the build part of Spec Engine (layer 4 in README).
- **Type:** software (automation that builds software).
- **Summary:** builds web apps from approved specs. Scripts first, AI only where a script cannot do the job, cheap models for coding (about 80% of the work).
- **Home:** `rutkala/spec-engine-template`.

### 1.2 Scope
- **In (v1):** all of the owner's public repos (U-01); web apps only (U-02).
- **Out (v1):** private repos, other product types.
- **Goal:** tickets get built, checked and released without the owner, except where this document says the owner is needed.

### 1.3 Definitions

| Term | Definition |
| :--- | :--- |
| Ticket | One atomic unit of work, held as a GitHub Issue in a strict format |
| Ready | A ticket that passed the checks in FR-003 |
| Rejection | A failed AI review, a failed preview check or a declined sensitive change (FR-008) |
| Fix try | One new attempt by the coder after another failed check (FR-006) |
| Preview | A private copy of the product used for checks before release |
| Sensitive change | A change listed in FR-009 |
| Finding | A problem or wish reported by one of the owner's agents |

### 1.4 References
`AGENTS.md`; project flow review `flow-vs-official-sources.md`.

## 2. Overall description
### 2.1 Perspective
New system, applied to new and existing repos.

### 2.2 Functions
Take work in, prepare tickets, check readiness, code, check, review, merge, preview, release or undo, escalate, notify, show status, pause and stop.

### 2.3 Users

| Role | Goals | May | May not |
| :--- | :--- | :--- | :--- |
| Owner (Radek) | Ship without supervising | Answer questions, approve gates and sensitive changes, pause, stop | |
| Owner's agents (a list the owner maintains, starting with Muse and the live testers, U-25) | Report problems and wishes | Have their items built without the owner's approval (U-03) | |
| Anyone else | | | Have their items started by the line (U-03) |

### 2.4 Operating environment
Public GitHub repos. Live testing by Antigravity scheduled agents.

### 2.5 Constraints
- Coding uses the Gemini API free tier, called from GitHub Actions. No paid usage.
- Nothing is in production yet.
- Every new ask expands into a full module/feature with its own backlog. It is never shrunk.
- No assumptions: open points become atomic questions with options.

### 2.6 User documentation
An owner's runbook (set up a repo, pause, stop, handle stuck tickets) and a description of how the line works inside (U-30).

### 2.7 Assumptions and dependencies
- Confirmed assumptions: none.
- Dependencies: GitHub, Gemini API free tier, Antigravity.

## 3. Specific requirements
### 3.1 Interfaces
- **Owner:** GitHub notification each time something needs the owner (U-10); one GitHub Project board with status and history of all repos (U-14).
- **Hardware:** none.
- **Software:** GitHub Issues and Projects; Gemini API; Antigravity.

### 3.2 Functional requirements
All are priority Must (U-31).

**FR-001 Take in work.** Role: owner, owner's agents. Trigger: a new item. Rule: only their items may be built (U-03). Existing issues become ready only after the audit of their area (U-16). Edge: items from anyone else are not started.
**FR-002 Prepare tickets.** Trigger: a tester finding. Rule: the line turns it into a ready ticket without the owner (U-15). The backlog is turned into Issues by a script, in a strict format. Edge: behaviour the spec does not cover is held for a conversation with the architect (U-20); a duplicate finding is closed and linked to the original (U-21).
**FR-003 Check readiness.** Rule: strict format, blocking tickets closed, files the ticket says it will change exist (new files are declared as new), traces to a spec requirement, and one AI check against the spec (U-04). Edge: the line repairs a failing ticket once; if it still fails, it waits for the architect (U-22).
**FR-004 Choose the next ticket.** Rule: one ticket per repo at a time (U-05). Order: the owner's priority first, then data loss or access, wrong numbers, blocked task, annoyance, cosmetic (U-23).
**FR-005 Code the ticket.** Rule: within the constraints in 2.5.
**FR-006 Fix failed checks.** Rule: the coder gets three fix tries; then the ticket stops and goes to the owner and architect (U-19). These failures are not rejections (U-08).
**FR-007 Review.** Rule: an AI review of each change. A failed review is a rejection (U-08).
**FR-008 Escalate.** Rule: after two rejections the ticket is labelled `for-architect` and leaves the line. The line continues with tickets that do not depend on it (U-09).
**FR-009 Merge.** Rule: changes that pass checks merge without the owner, except changes to rules, workflows, secrets, existing tests (changed or deleted), test settings, stored data formats and release settings, which wait for the owner. New tests merge (U-06, U-13). Edge: if the owner declines a waiting change, the coder retries with the owner's comment and it counts as a rejection (U-24).
**FR-010 Preview and release.** Rule: a merged change goes to a preview; if browser checks pass, it is released to live automatically (U-07). Edge: breakage found after release becomes an urgent fix ticket at the front of the queue, without undoing (U-26); the line does not run on a repo without tests and a preview; setting them up is architect work (U-27).
**FR-011 Undo a failed preview.** Rule: the merged change is undone automatically and the ticket is retried (U-18). A failed preview check is a rejection (U-08).
**FR-012 Quota.** Rule: when the free quota runs out, the line waits and resumes by itself, without a notification (U-11).
**FR-013 Pause and stop.** Rule: the owner can pause one repo, and stop the whole line with one action (U-12). Edge: a pause lets the ticket in work finish; a stop halts it at once (U-28). A change merged but not yet released when a stop lands is held until the owner restarts (U-38).
**FR-014 Notify.** Rule: GitHub notification each time something needs the owner (U-10).
**FR-015 Show status.** Rule: one GitHub Project board across repos (U-14).

### 3.3 Quality of service
- **Performance:** no speed target; time per ticket is only recorded (U-29).
- **Security and privacy:** strangers' items are not built (U-03). Their comments and text never reach the coder; it reads only text from the owner and the owner's agents (U-32). Secrets changes wait for the owner (U-13).
- **Reliability:** resumes after quota (FR-012); undoes failed previews (FR-011).
- **Maintainability and portability:** runs on any of the owner's public web app repos (U-01, U-02).

### 3.4 Compliance
The line blocks changes that would publish personal data, and dependencies with restrictive licences (U-33). Only permissive licences (MIT, Apache, BSD and similar) pass on their own; any other or unknown licence waits for the owner (U-39).

### 3.5 Data
Entities: repo, ticket, finding, change, check result, rejection count, fix try count. A ticket keeps its history on the board and the Issue. Run logs may expire, but a summary of cost and outcome stays on each ticket forever (U-34).

## 4. Verification and acceptance
- v1 is done when twenty tickets have gone through the line on one repo (U-17). They run on a new small web app (U-35), which needs its own spec. Pass: at least 14 of 20 finish without the owner, and nothing broken is left live (U-36). Approving a sensitive change does not count as needing the owner (U-37).
- Each FR is verified by a scenario with an id that a test refers to (flow review C5).

## 5. Open items
None. Approved; Gate 2 is in progress.

## 6. Inputs to Gate 2 (not requirements)
The flow review: stages 0-6 and corrections C1-C10.
