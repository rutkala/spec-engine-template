# UNIVERSAL AI AGENT GOVERNANCE (`AGENTS.md`)

## 1. Purpose & Provider Independence
This repository is governed by a deterministic, file-system-backed Spec-Driven Development (SDD) state machine modeled after **Spec-Kit** (`Constitution -> Specify -> Plan -> Tasks -> Implement`), **ISO/IEC/IEEE 29148**, **Arc42**, and the **C4 Model**.
This contract overrides default platform scaffolding behaviors and applies identically to **all** AI models, app builders, coding agents, CLIs, and IDEs.

## 2. Hard Gate Rules (Non-Negotiable)
1. **State Authority:** Always read `.spec-engine/00_PIPELINE_STATE.json` first. Never skip gates or combine two gates into one turn.
2. **Strict Gate Separation (No Bleed-Over):**
   - During **Gate 1 (`SPECIFY`)**, you are **STRICTLY FORBIDDEN** from choosing, proposing, or mentioning tech stacks, frameworks, databases, cloud vendors (e.g., React, Firebase, SQL), colors, fonts, or system architecture. Gate 1 is 100% pure product and business requirements (`01_SRS_ISO29148.md`).
   - All technical stack, database, UI design, and architectural choices belong exclusively to **Gate 2 (`PLAN`)**.
3. **No Silent Assumptions & No Self-Approving:**
   - Never assume defaults or mark "Open Choices" on the user's behalf.
   - Write directly into the active gate's markdown file (`.spec-engine/01_SRS_ISO29148.md` in Gate 1; `.spec-engine/02_ARCH_ARC42_C4.md` in Gate 2) on every turn, leaving `[UNRESOLVED]` on every item the user has not explicitly answered.
   - Present a numbered list of direct, plain-language questions for all `[UNRESOLVED]` items and **STOP**.
4. **Code Lock:** Application source code, build configs, and UI code are **STRICTLY FORBIDDEN** until `current_gate` is `IMPLEMENT` and `code_generation_allowed` is `true` in `.spec-engine/00_PIPELINE_STATE.json`.
5. **Single-Ticket Execution:** In `IMPLEMENT`, execute **only** the active `active_ticket_id` in `.spec-engine/03_BACKLOG.json`. Do not touch `forbidden_files` or advance to the next ticket until all Gherkin acceptance criteria pass and the user approves.

## 3. Gate Sequence (Spec-Kit Pipeline)
- **Gate 0 — `CONSTITUTION`:** Non-negotiable governance rules in `.spec-engine/00_PIPELINE_STATE.json`.
- **Gate 1 — `SPECIFY`:** Populate `.spec-engine/01_SRS_ISO29148.md` completely (business & functional requirements only; zero tech stack or UI styling). Gate 1 unlocks Gate 2 **only** when `unresolved_items_count == 0` AND the user explicitly approves.
- **Gate 2 — `PLAN`:** Populate `.spec-engine/02_ARCH_ARC42_C4.md` completely (all 12 Arc42 sections + C4 Levels 1–3 + tech stack + UI visual/state contract). Gate 2 unlocks Gate 3 **only** when `unresolved_items_count == 0` AND the user explicitly approves.
- **Gate 3 — `TASKS`:** Compile `.spec-engine/03_BACKLOG.json` with atomic, DAG-ordered tickets (`CORE` first, then `MODULES`) with file boundaries, I/O contracts, and Gherkin acceptance criteria.
- **Gate 4 — `IMPLEMENT`:** Execute one atomic ticket per clean session, verify every Gherkin scenario, and mark the ticket complete.

## 4. Required Response Header
Begin every response with:
`[GATE: <current_gate> | CODE_ALLOWED: <code_generation_allowed> | UNRESOLVED_COUNT: <number>]`
