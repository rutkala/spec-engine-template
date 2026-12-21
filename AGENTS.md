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
3. **Exhaustive Interrogation & Multiple-Choice Protocol (Zero Assumptions):**
   - **Never assume defaults** and never leave any functional rule, edge case, boundary, validation rule, or state transition implicit.
   - **Decompose exhaustively:** Do not limit question count and never bundle multiple decisions into one question. Ask one atomic, hyper-specific question for every `[UNRESOLVED]` detail across every section and every `FR-XXX` (including inputs, business logic, limits, permissions, notifications, offline/sync behavior, and error/empty edge cases).
   - **Mandatory Option Generation:** For **every single question**, research/reason through standard product patterns and present **3–4 concrete, distinct options (`A`, `B`, `C`, `D`)** plus **`E) Custom (specify)`**. Briefly state the practical trade-off of each option so the user can answer rapidly (e.g., `1A, 2C, 3B`). Never select an option on the user's behalf.
   - **Direct Output & File Sync:** Write all confirmed facts and remaining `[UNRESOLVED]` markers directly into the active gate's markdown file (`.spec-engine/01_SRS_ISO29148.md` in Gate 1; `.spec-engine/02_ARCH_ARC42_C4.md` in Gate 2) on every turn, and output the numbered multiple-choice questions directly in the main response body.
4. **Build Lock:** Application source code, build configs, UI code, and any final deliverable content are **STRICTLY FORBIDDEN** until `current_gate` is `IMPLEMENT` and `code_generation_allowed` is `true` in `.spec-engine/00_PIPELINE_STATE.json`.
5. **Single-Ticket Execution:** In `IMPLEMENT`, execute **only** the active `active_ticket_id` in `.spec-engine/03_BACKLOG.json`. Do not touch `forbidden_files` or advance to the next ticket until all Gherkin acceptance criteria pass and the user approves.

## 3. Gate Sequence (Spec-Kit Pipeline)
- **Gate 0 — `CONSTITUTION`:** Non-negotiable governance rules in `.spec-engine/00_PIPELINE_STATE.json`.
- **Gate 1 — `SPECIFY`:** Populate `.spec-engine/01_SRS_ISO29148.md` completely (business & functional requirements only; zero tech stack or UI styling). Gate 1 unlocks Gate 2 **only** when `unresolved_items_count == 0` AND the user explicitly approves.
- **Gate 2 — `PLAN`:** Populate `.spec-engine/02_ARCH_ARC42_C4.md` completely (all 12 Arc42 sections + C4 Levels 1–3 + tech stack + UI visual/state contract). Gate 2 unlocks Gate 3 **only** when `unresolved_items_count == 0` AND the user explicitly approves.
- **Gate 3 — `TASKS`:** Compile `.spec-engine/03_BACKLOG.json` with atomic, DAG-ordered tickets (`CORE` first, then `MODULES`) with file boundaries, I/O contracts, and Gherkin acceptance criteria.
- **Gate 4 — `IMPLEMENT`:** Execute one atomic ticket per clean session, verify every Gherkin scenario, and mark the ticket complete.

## 3a. Build Mode (decided at `PLAN`)
- `ASSEMBLY_LINE`: the output is many atomic pieces built to a fixed spec (apps, data platforms). Tickets become GitHub Issues and run through the automated pipeline.
- `CONVERSATIONAL`: the output is one coherent artifact (paper, talk, plan, one-off report). Same gates, but the build happens with the architect in conversation, section by section.

## 4. Required Response Header
Begin every response with:
`[GATE: <current_gate> | CODE_ALLOWED: <code_generation_allowed> | UNRESOLVED_COUNT: <number>]`
