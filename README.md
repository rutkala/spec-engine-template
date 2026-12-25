# Spec Engine

**Master source of Radek's spec-driven framework.** Framework rules change only here; every product repo starts from this template. This copy stays blank: product specs live in their own repos.

## Product card
- **What:** a framework that takes any idea through Specify → Plan → Tasks → Build (rules, templates, scripts, pipeline workflows).
- **For:** every idea, software or not, gets a full spec and backlog before anything is built. AI only where a script can't do the job.
- **Type:** framework / template, not an app.
- **Where:** `rutkala/spec-engine-template` (master). Product repos are created from it as a GitHub template.
- **Build mode:** conversational (prototyped with the architect, owner approves each change). The pipeline is one of its parts, built later.
- **Roadmap:** 1) clean master, product-agnostic gates, layers and handoffs · 2) script the no-AI gates · 3) pilot a full reverse-engineering audit on one small repo · 4) GitHub Actions pipeline.

Every new idea starts with a product card like this one.

## AI layers and handoffs
| Layer | Role | Tool (current) |
| :--- | :--- | :--- |
| 1. Personal guide | First-line support. Answers only with sources; when unsure it checks or asks, never guesses. | Muse (under review) |
| 2. Ideation | Free-flow, immersive exploration; ends with a summary. | Google AI Mode |
| 3. Architect | Critique, push-back, product card, spec and plan, prototypes. | Claude |
| 4. Assembly | Builds `ASSEMBLY_LINE` products from approved specs: scripts first, cheap models for coding. | GitHub Actions + API models |
| 5. Testers | Black-box testing of the live product only: no code, no backend. Each tester gets a domain-specialist brief. | Browser agents |

**Handoffs are files, not copy-paste.** Ideation summary (+ Muse's notes) → `ideas/<topic>.md` → architect turns it into the gate files → pipeline builds from them → testers get only the URL plus a test brief. Git is the shared memory between layers.

**Meeting mode (layers 1+2):** Muse sits in on the Google AI Mode session as a partner: it reads the tab and gives the owner its questions and context. It never types into Google itself. It uses a separate browser profile with only Google signed in.

## Development lifecycle
One flow for every product. The assembly line is layer 4 only. What each layer hands over is in the handoff line above; the gate files are under Files.

| Layer | Gate | Owner |
| :--- | :--- | :--- |
| 2. Ideation (layer 1 sits in) | none | leads the session |
| 3. Architect: product card | none | approves the card |
| 3. Architect | 0 `CONSTITUTION` | approves once per product |
| 3. Architect | 1 `SPECIFY` | approves each change at zero unresolved items |
| 3. Architect | 2 `PLAN` | approves each change at zero unresolved items |
| 3. Architect | 3 `TASKS` | approves the tickets of each change |
| 4. Assembly | 4 `IMPLEMENT` | `AGENTS.md` rule 5 and the assembly line's spec (FR-009) differ: not decided |
| 5. Testers | none | not needed |

- **Prototyping phase:** inside gates 1 and 2, never a gate of its own. The owner looks at a table or a page and says yes or no. Rules: `AGENTS.md` 3c.
- **The way back:** what testers find comes back. A fault in something the spec covers returns to layer 4 as a ticket. Anything new returns to layer 3 for a product card.
- **Existing products** enter the same flow through brownfield mode (`AGENTS.md` 3b).
- **`CONVERSATIONAL` mode:** same gates; the build is with the architect, not in layer 4 (`AGENTS.md` 3a).
- **Not in the rules yet:** the owner's approval of the product card and of Gate 0. `AGENTS.md` and the state file do not ask for them.

## Working rules with the architect
- Discussion, critique and architecture happen in chat, with no separate threads.
- Separate threads only for prototypes or work the chat can't do (reading a repo, using the browser). Never one thread per issue.
- Production work goes through the assembly line.
- Every new ask expands into a full product, module or feature with its own backlog. It never gets shrunk into a quick fix.

## Files
- `AGENTS.md`: provider-agnostic rules (gates, interview protocol, locks, build mode).
- `.spec-engine/00_PIPELINE_STATE.json`: gate state, product type, build mode.
- `.spec-engine/01_SRS_ISO29148.md`: requirements (what and why).
- `.spec-engine/02_ARCH_ARC42_C4.md`: plan (how).
- `.spec-engine/03_BACKLOG.json`: tickets; a script turns them into GitHub Issues in `ASSEMBLY_LINE` mode.
