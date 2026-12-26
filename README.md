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
| 1. Personal guide | The owner's digital twin: holds their personal information, supports daily and operational work, sits beside them during ideation. Research, ideas, design and coding are not its role. Answers only with sources; when unsure it checks or asks, never guesses. | Muse (under review) |
| 2. Ideation | Where every idea starts: brainstorming, research, critical thinking. Ends with a brief. | Google AI Mode |
| 3. Architect | Market research, product card, full specification, design and backlog, critique. Decides the technical side and reports it. | Claude |
| 4. Assembly | Takes one issue at a time through scripted reviews, coding at three levels, cheapest first, scripted tests, merge and deploy to UAT. | GitHub Actions + API models |
| 5. Testers | Black-box testing of the product in UAT as business users: no code, no backend. Each tester gets its own brief. | Scheduled browser agents |

**Handoffs are files, not copy-paste.** Brief (pasted once into the project chat) → `ideas/<topic>.md` → architect turns it into the gate files → pipeline builds from them → testers get only the UAT address plus a test brief. Git is the shared memory between layers.

**Meeting mode (layers 1+2):** Muse sits in on the Google AI Mode session as a partner: it reads the tab and gives the owner its questions and context. It may ask Google AI Mode for the brief when the owner wants it to. It uses a separate browser profile with only Google signed in.

## Development lifecycle
One workflow for every product and topic: idea → prototyping (design only) → assembly line → UAT → production. The steps, the stations and who decides what are in `LIFECYCLE.md`.

## Working rules with the architect
- Discussion, critique and architecture happen in chat, with no separate threads.
- Separate threads only for prototypes or work the chat can't do (reading a repo, using the browser). Never one thread per issue.
- Production work goes through the assembly line.
- Every new ask expands into a full product, module or feature with its own backlog. It never gets shrunk into a quick fix.

## Files
- `LIFECYCLE.md`: the workflow from idea to production.
- `templates/brief.md`: the text that turns a discussion into a brief.
- `AGENTS.md`: provider-agnostic rules (gates, interview protocol, locks, build mode).
- `.spec-engine/00_PIPELINE_STATE.json`: gate state, product type, build mode.
- `.spec-engine/01_SRS_ISO29148.md`: requirements (what and why).
- `.spec-engine/02_ARCH_ARC42_C4.md`: plan (how).
- `.spec-engine/03_BACKLOG.json`: tickets; a script turns them into GitHub Issues in `ASSEMBLY_LINE` mode.
