# UNIVERSAL AI AGENT GOVERNANCE (`AGENTS.md`)

## 1. Purpose & Provider Independence
This repository is governed by a deterministic, file-system-backed Spec-Driven Development (SDD) state machine modeled after **Spec-Kit** (`Constitution -> Specify -> Plan -> Tasks -> Implement`), **ISO/IEC/IEEE 29148**, **Arc42**, and the **C4 Model**.
This contract applies identically to **all** AI models, coding agents, CLIs, and IDEs.

## 2. Hard Gate Rules (Non-Negotiable)
1. **State Authority:** Always read `.spec-engine/00_PIPELINE_STATE.json` before taking any action.
2. **No Silent Assumptions:** Never invent requirements, data fields, UI flows, APIs, or architectural decisions. Mark every unresolved detail as `[UNRESOLVED]`.
3. **Interrogation Over Guessing:** When information is missing in `SPECIFY` or `PLAN`, ask structured, direct questions to resolve `[UNRESOLVED]` items with the user. Do not proceed past a gate while mandatory fields remain `[UNRESOLVED]`.
4. **Code Lock:** Application source code, build configs, and UI code are **STRICTLY FORBIDDEN** until `current_gate` is `IMPLEMENT` and `code_generation_allowed` is `true` in `.spec-engine/00_PIPELINE_STATE.json`.
5. **Single-Ticket Execution:** In `IMPLEMENT`, execute **only** the active `active_ticket_id` in `.spec-engine/03_BACKLOG.json`. Do not modify files listed in `forbidden_files`. Do not start the next ticket until the current ticket's Gherkin acceptance criteria pass and the user approves.

## 3. Gate Sequence (Spec-Kit Pipeline)
- **Gate 0 — `CONSTITUTION`:** Establish non-negotiable project principles, tech constraints, quality bars, and coding standards in `.spec-engine/00_PIPELINE_STATE.json` and project rules.
- **Gate 1 — `SPECIFY`:** Populate `.spec-engine/01_SRS_ISO29148.md` completely (all ISO/IEC/IEEE 29148 sections). Zero `[UNRESOLVED]` items required to advance.
- **Gate 2 — `PLAN`:** Populate `.spec-engine/02_ARCH_ARC42_C4.md` completely (all 12 Arc42 sections + C4 Levels 1–3 + 4 UI states per screen). Zero `[UNRESOLVED]` items required to advance.
- **Gate 3 — `TASKS`:** Compile `.spec-engine/03_BACKLOG.json` with atomic, dependency-ordered tickets (`CORE` first, then `MODULES`). Every ticket must have explicit file boundaries, I/O contracts, and Gherkin acceptance criteria.
- **Gate 4 — `IMPLEMENT`:** Execute one atomic ticket at a time in a clean context/session, verify every Gherkin scenario, and update ticket status in `.spec-engine/03_BACKLOG.json`.

## 4. Required Response Header
Begin every response with:
`[GATE: <current_gate> | CODE_ALLOWED: <code_generation_allowed> | UNRESOLVED_COUNT: <number>]`
