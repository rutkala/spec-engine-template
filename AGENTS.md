# UNIVERSAL AI AGENT GOVERNANCE (`AGENTS.md`)

## 1. Purpose & Provider Independence
This repository is governed by a deterministic, file-system-backed Spec-Driven Development (SDD) state machine modeled after **Spec-Kit** (`Constitution -> Specify -> Plan -> Tasks -> Implement`), **ISO/IEC/IEEE 29148**, **Arc42**, and the **C4 Model**.
This contract overrides default platform scaffolding behaviors and applies identically to **all** AI models, app builders, coding agents, CLIs, and IDEs.

## 2. Hard Gate Rules (Non-Negotiable)
1. **State Authority:** Always read `.spec-engine/00_PIPELINE_STATE.json` first. Never skip gates or combine two gates into one turn.
2. **Strict Gate Separation (No Bleed-Over):**
   - During **Gate 1 (`SPECIFY`)**, you are **STRICTLY FORBIDDEN** from choosing, proposing, or mentioning *how* the product will be built: tech stacks, frameworks, databases, cloud vendors, tools, formats, colors, fonts, layouts, or architecture. Gate 1 is 100% pure *what* and *why* (`01_SRS_ISO29148.md`).
   - All *how* choices (stack, tools, structure, visual design, and the `build_mode`) belong exclusively to **Gate 2 (`PLAN`)**.
   - **Product-agnostic:** the gates apply to any product type (software, data platform, report, paper, content series, plan). For non-software products, read "code" as "the deliverable itself" and adapt section names; never skip a gate.
3. **Zero Assumptions & Question Protocol:**
   - **Never assume defaults** and never leave any functional rule, edge case, boundary, validation rule, or state transition implicit.
   - **Who answers:** the brief and the market research first. What they do not answer about what the product must do is a question to the user. Technical and infrastructure choices are the architect's: decide, write the choice and its reason into the gate file, and report it. The full split is in `LIFECYCLE.md`, "Who decides what".
   - **Decompose exhaustively:** never bundle multiple decisions into one question. Resolve every `[UNRESOLVED]` detail across every section and every `FR-XXX` (including inputs, business logic, limits, permissions, notifications, offline/sync behavior, and error/empty edge cases).
   - **Mandatory Option Generation:** For every question to the user, research/reason through standard product patterns and present **3–4 concrete, distinct options (`A`, `B`, `C`, `D`)** plus **`E) Custom (specify)`**. Briefly state the practical trade-off of each option so the user can answer rapidly (e.g., `1A, 2C, 3B`). Never answer a question about what the product must do on the user's behalf.
   - **Direct Output & File Sync:** Write all confirmed facts and remaining `[UNRESOLVED]` markers directly into the active gate's markdown file (`.spec-engine/01_SRS_ISO29148.md` in Gate 1; `.spec-engine/02_ARCH_ARC42_C4.md` in Gate 2) on every turn, and output the numbered multiple-choice questions directly in the main response body.
4. **Build Lock:** Application source code, build configs, UI code, and any final deliverable content are **STRICTLY FORBIDDEN** until `current_gate` is `IMPLEMENT` and `code_generation_allowed` is `true` in `.spec-engine/00_PIPELINE_STATE.json`.
5. **Single-Ticket Execution:** In `IMPLEMENT`, execute **only** the active `active_ticket_id` in `.spec-engine/03_BACKLOG.json`. Do not touch `forbidden_files` or advance to the next ticket until all Gherkin acceptance criteria pass. On the assembly line a change that passes all tests merges without the user, except the changes that wait for the user (`LIFECYCLE.md`); in `CONVERSATIONAL` mode the user approves each step.

## 3. Gate Sequence (Spec-Kit Pipeline)
The gates sit inside the workflow in `LIFECYCLE.md`. The user approves Gates 1, 2 and 3 on a one-screen summary with the full file linked.
- **Gate 0 — `CONSTITUTION`:** Non-negotiable governance rules in `.spec-engine/00_PIPELINE_STATE.json`.
- **Gate 1 — `SPECIFY`:** Populate `.spec-engine/01_SRS_ISO29148.md` completely (business & functional requirements only; zero tech stack or UI styling). Gate 1 unlocks Gate 2 **only** when `unresolved_items_count == 0` AND the user explicitly approves.
- **Gate 2 — `PLAN`:** Populate `.spec-engine/02_ARCH_ARC42_C4.md` completely (all 12 Arc42 sections + C4 Levels 1–3 + tech stack + UI visual/state contract). Gate 2 unlocks Gate 3 **only** when `unresolved_items_count == 0` AND the user explicitly approves.
- **Gate 3 — `TASKS`:** Compile `.spec-engine/03_BACKLOG.json` with atomic, DAG-ordered tickets (`CORE` first, then `MODULES`) with file boundaries, I/O contracts, and Gherkin acceptance criteria. Gate 3 unlocks Gate 4 **only** when the user explicitly approves.
- **Exception:** the assembly line's own documents (`LIFECYCLE.md`, section Exception).
- **Gate 4 — `IMPLEMENT`:** Execute one atomic ticket per clean session, verify every Gherkin scenario, and mark the ticket complete.

## 3a. Build Mode (decided at `PLAN`)
- `ASSEMBLY_LINE`: every product, whatever its type. Tickets become GitHub Issues and run through the automated pipeline.
- `CONVERSATIONAL`: only the framework and the line itself, which cannot build themselves. Same gates, but the build happens with the architect in conversation, and the user approves each change.

## 3b. Brownfield Mode (an existing product with code, tests or issues but no spec)
Derived, not stored: it applies whenever a module has no baseline spec yet. Output goes to `.spec-engine/brownfield/<module>/`. Application code is read-only.
1. **Inventory by script, no AI** (`scripts/audit/`): issues by hierarchy, code files, tests, and which issue cites which path. Facts only, every line backed by a path or issue number.
2. **Reuse, never duplicate:** existing issues stay the owner of their tickets. The baseline links to them by number and does not copy them.
3. **Baseline draft (AI):** requirements as Gherkin scenarios (3-5 steps) plus architecture notes. Gate 1's "no how" rule is relaxed here for facts only: a "how" statement is allowed if it is `observed`.
4. **Tags on every statement:** `observed` (a file and line, test, or closed issue with evidence supports it), `inferred` (AI reading), `confirmed` (the owner answered it). Only the owner can set `confirmed`. A statement that records a bug as behaviour must say so.
5. **Interview on the gaps:** every `inferred` item, doc/code conflict, and code with no issue becomes one atomic question (rule 3 above). Nothing is rewritten before the answer.
6. **Characterization tests** for observed behaviour without a test; a script checks that every `observed` requirement id maps to a test id.
7. **ANALYZE gate:** spec vs inventory vs tests vs issues. Output is a gap list, not fixes. Fixes become normal changes.
Open questions stay open. The audit never shrinks a module to a "slice".

## 3c. Prototyping (Gates 1 to 3)
Prototyping is design only and always starts with market research. The order, the evidence rules and the limits on throwaway trials are in `LIFECYCLE.md`, step 2. A trial is the one exception to rule 4: its code answers one design question, is thrown away, never becomes a deliverable and is listed in no ticket. During Gate 1 a trial shows *what* only (sample rows, a profile of real inputs).

## 4. Required Response Header
Begin every response with:
`[GATE: <current_gate> | CODE_ALLOWED: <code_generation_allowed> | UNRESOLVED_COUNT: <number>]`
