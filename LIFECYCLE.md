# Development lifecycle

The one workflow for every product and every topic: software, data, reports, documents, plans. The owner described it on 25 Dec 2026 and agreed to the design on 26 Dec 2026.

Gates and locks are in `AGENTS.md`. The tools of each layer are in `README.md`. This file holds the order of work, the stations and who decides what.

**Tokens:** as few as possible at every step. The effort goes into what surrounds the coding: description, specification, tight limits, then tests (owner, 26 Dec 2026).

**Goal:** all work with AI at the highest quality. No hallucinations, no simplifying, no assumptions. Proper planning, research and design.

| Step | Who works | Ends with |
| :--- | :--- | :--- |
| 1. Idea | Owner in the ideation tool, personal guide beside them | A brief the owner confirmed |
| 2. Prototyping, design only | Architect | Approved specification, design and full backlog |
| 3. Assembly line | Scripts, and coders at three levels, the cheapest first | A merged change, deployed to UAT |
| 4. UAT | Tester agents acting as business users | Findings |
| 5. Production | The owner says yes, a script releases | A release |

## Who decides what

The architect decides technical and infrastructure choices, writes each one down with its reason, and reports it. The owner can overrule any of them.

To the owner:
- The idea, and the confirmed brief.
- What the product must do, when neither the brief nor the market research answers it. Few questions, in plain words.
- Approval of three summaries per product: specification, design, backlog. One screen each, with the full file linked. Each opens with the weak points: the architect's own proposals, facts not checked, rules no script checks, places where the brief and the market disagree. The design summary shows pictures of the main screens.
- Money, accounts and keys, and anything in production that cannot be undone.
- Changes to rules, workflows, secrets, existing tests, test settings, stored data formats and release settings; a licence that is not on the allowed list; issues with no code; data that would be deleted or rewritten.
- Changes to the line, and to an approved design.

## 1. Idea and brief

Every idea starts in the ideation tool and ends in a brief with seven parts (`templates/brief.md`). The brief is pasted once into the project chat. It is scanned for personal details before it is filed as `ideas/<topic>.md`; if any are found, nothing is filed until the owner answers. The architect restates the brief in a few lines. Market research starts only after the owner says yes or corrects it. The architect writes the product card from the confirmed brief.

## 2. Prototyping: design only

Everything made here is a document or a throwaway trial, never the product. Always in this order:

1. **Market research**, before Gate 1. Which products solve this, with which modules, features and screens. Every fact carries a link, a date and the quoted words. A script opens every link and looks for the quote; what it cannot open is marked "not checked". Facts in the brief go through the same check. A second AI session, which did not write the research, tries to disprove each finding.
2. **Specification** (Gate 1). A modern, complex product with many modules and features, even when the idea is a simple tool. Every feature names its source: the brief or the market. Two exceptions, each marked and counted: a question to the owner, and a proposal of the architect when the market shows nothing.
3. **Design** (Gate 2). Architecture, tools, data and UX/UI: every screen, with its empty, loading and error states.
4. **Full backlog** (Gate 3). Every feature as issues in the strict format, each with scenarios, ordered in releases. Release 1 is usable on its own. Nothing is left out.
5. **Which line.** The architect decides whether the product runs on the existing line with its own settings or needs a dedicated one.
6. **Review of all issues**, before the owner approves the backlog (owner, 26 Dec 2026).
   - By script, over the whole backlog: the formal and architectural reviews, and every part of the technical review that needs no merged code. A script also traces every feature to its source.
   - Then (architect's proposal) one AI session that did not write the issues reads the backlog and the specification once. It looks for what a script cannot see: an issue that asks for the wrong thing, contradicts another one or can be read in two ways. It only writes notes; the architect answers each one.
   - The architect corrects the issues here. The backlog goes to the owner only when no script fails and no note is unanswered.
   - Issues written or corrected later (a UAT finding, a production bug, an issue back from "to architect") pass the same scripts before they enter the line, without the AI reading. The owner approves them only when they change the approved specification or design, or are on the list of changes that wait for the owner (architect's proposal).

A trial answers one design question. Its code is thrown away, no issue lists a trial file, and it never touches production storage.

## 3. The assembly line

One GitHub Actions workflow, started several times for one issue. All starts are linked on the issue. Stations 2 and 3 repeat the reviews of step 2 above with the same scripts, because issues merged earlier change the code. No AI reads the issue again.

1. **One issue** from the backlog. The architect writes every issue. Before a release starts on the line, the architect writes its scenario checks and checks its issues against the code already merged.
2. **Formal review**, by script. All parts filled; scenarios as given, when, then, each with an example of exact input and result; names a requirement; the files it changes exist, new files declared as new; the issues it waits for are merged.
3. **Technical review, then architectural review**, by script.
   - Technical: every scenario has its check, which runs and fails before the coding. The tables, tools and packages it names exist or are declared. It is under the size limit for a lower model.
   - Architectural: it changes only files inside the module the design names, and adds no tool, key or data format the design does not name.
4. **Coding, then the pull request tests.** The cheapest coder starts (levels below). Every code rule is checked by a script, built into a template, or decided in the issue; any other rule goes on a visible "not checked" list. Each product has one short page of context for the coder. Scripts, not AI, accept or reject the pull request (on the first 20 issues an AI also reads it and only writes findings), in this order: only the named files changed, tests and rules untouched; style and types; unit tests; scenario checks, with Playwright for pages; accessibility; keys, licences and personal data.
5. **Merge and deploy to UAT**, without the owner, except for the changes that wait for the owner. A failed deploy to UAT is undone automatically and costs one try.

**Rework.** A failed review sends the issue to rework. After two reworks, counted across all reviews, it is marked "to architect". A reworked issue starts again at the formal review. A rework may correct the format and names, never the requirement, the scenarios or their checks.

**Three levels of coder** (owner, 26 Dec 2026). Every issue starts at level 1 and moves up only when the level below has used its tries. All levels work from the same issue, may change the same files and pass the same tests.

| Level | Coder | Tries | What it does |
| :--- | :--- | :--- | :--- |
| 1 | Our script, one request to a cheap model | 3 | Returns the files, nothing else. The line's own tests find the faults |
| 2 | Antigravity agent | 2 | Also runs the checks itself and repairs its work |
| 3 | Claude, on the owner's subscription | 1 session | First decides whether the issue is wrong. If so, corrects it and sends it back to the formal review and level 1. Codes only when the issue is clear and simply hard |

When level 3 fails too, the issue stops and the owner is told.

**To architect.** The issue leaves the line and the owner gets one notification. The architect rewrites it, splits it or changes the design. Coding it is allowed only as level 3. A design change goes to the owner.

**Scenario checks** are test files in the product's repository, written before the coding by the architect for the first product. The coder never writes or changes the tests that decide on its own work.

**Keeping the line honest:**
- **By hand first.** One real issue goes through every station by hand before the workflow is automated, station by station.
- **Planted faults.** Before the first real issue, the line must reject four faulty changes.
- **Fixed test set.** The first 20 issues and the planted faults are run again whenever a rule, the coder setting or the model changes.
- **Repeated faults.** When the same kind of fault fails two issues, the architect proposes one new check.
- **Scoreboard**, by script: issues merged at the first try, reworks and fix tries per issue, issues sent to the architect, findings a script could repeat, faults found in UAT and after a release.

## 4. UAT

A permanent copy of the product at its own address, updated after every merge, separate from production and closed to the public. Scheduled tester agents each get the address and a brief (who they are, what they try to do, what they report), and no code. Every finding goes to the architect first. It becomes an issue only when a script can repeat it. What the specification does not cover goes back to design. The rest is closed with the reason.

## 5. Production

For the first product the owner says yes to each release after opening UAT; a script releases. The undo is one scripted command, tried on UAT before the first release. Once a release exists, a script watches production and files a finding. A bug found after a release becomes an urgent issue.

## Exception

The line itself cannot build itself. The architect builds it and the owner approves each change. For the line's own documents (its files in `.spec-engine/changes/`) the architect merges and reports, and the owner can overrule (owner, 26 Dec 2026). Code, workflows, money, keys, production and what a product must do still wait for the owner.

## Not proven or not decided

- Whether strict rules make a lower model good enough. The pass mark measures it: 20 issues, at least 14 without the owner. An issue is finished when it is on UAT with all tests passed.
- How often each level of coder succeeds on real issues, and how level 3 starts without a person. So far one small issue was measured (`trials/coder/RESULT.md`).
- How testers sign in to UAT and report. It is tried before the line depends on it.
- For the owner, before the first release: whether a script may later release alone; whether the line builds what the personal guide asks for without the owner's approval.
- For the architect: a UAT for data products.

The approved specifications in `.spec-engine/changes/` predate this file. Until each is changed through its own gates, they stay as they are; where they differ, nothing new is built on the differing part.
