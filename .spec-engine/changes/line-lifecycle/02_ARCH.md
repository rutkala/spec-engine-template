# Assembly line aligned with the lifecycle: architecture (change to `../assembly-line/02_ARCH.md` and `../data-platform/02_ARCH.md`)

Gate 2 (PLAN), approved by the owner 2026-12-26. Requirements: `01_SRS.md`. What those two documents say stays unless named here.
All decisions are the architect's (**L-n**), with the reason beside them. **[try]** = not proven; section 10 says how it is tried and what happens if it fails.

## 1. Weak points of this design
- Untried: the free quota over a full day of tickets, testers entering UAT, their findings form, and one workflow with several starts on a real repository.
- The coder levels rest on one small ticket. Real tickets are larger, and the numbers will move.
- The size limits for a ticket (L-5) are starting values, not measurements.
- The reviews compare a ticket with files the architect writes. A mistake in those files passes every review.
- UAT for data needs a second Cloudflare account and possibly money. Data tickets wait for the owner on that.

## 2. The line in one picture
```mermaid
flowchart TB
  B[Whole backlog] --> BR[Same reviews by script, then one AI reading]
  BR -->|faults| AR[Architect corrects] --> BR
  BR -->|clean| OK[Owner approves the backlog] --> I
  I[Issue from the backlog] --> F[Formal recheck]
  F --> T[Technical recheck] --> A[Architectural recheck]
  F & T & A -->|fails| R[Rework by the lower model, at most 2] --> F
  R -->|third failure| X[To architect]
  A --> C[Coder] --> P[Pull request] --> K[Tests by script]
  K -->|fails: script 3 tries, Antigravity 2| C
  K -->|still fails| CL[Claude]
  CL -->|issue was wrong, corrected| F
  CL -->|issue is hard, coded| P
  CL -->|fails too| O
  K --> G{Waits for the owner?}
  G -->|no| M[Merge] --> U[Deploy to UAT]
  G -->|yes| O[Owner] -->|approves| M
  O -->|declines twice| X
  U -->|deploy fails| V[Undo the merge] --> C
  U --> W[Testers] -->|findings| X2[Architect]
  U --> Y[Owner says yes] --> Z[Release by script]
```

## 3. One workflow, several starts (L-1)
Each product has one file, `.github/workflows/line.yml`, which calls one shared workflow of the template at a pinned version. It replaces the planned `build-ticket`, `check` and `merge` workflows. `tick`, `import`, `intake`, `pause` and `resume` stay. Separate files, not starts of this one: `release`, `undo`, `stop` and `repeat` start by the owner's button, `watch` by an hourly schedule.

| Start | Trigger | Jobs, in order | Secrets |
| :--- | :--- | :--- | :--- |
| A. Reviews and coding | `tick` starts the ticket; also each rework and fix try | formal, technical, architectural, rework or coder, publisher | model key only in rework and coder; app only in publisher and state |
| B. Tests and merge | the line's pull request | the tests of section 6, AI reading, merge gate | none in the tests; model key in the AI reading; app in the merge gate |
| C. UAT | the merge | build, deploy to UAT, open every main page, undo if it fails | none in the build; Cloudflare UAT key in the deploy; app in the undo |

- **Why more than one start:** GitHub counts tests toward a merge only when a pull request or a push started them ([docs](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)), and jobs cannot loop.
- Every start writes its link into the ticket's one status comment, so the issue shows the whole story.
- The GitHub App makes the pull request and the merge, because events made with the default token start no workflow.
- The publisher runs from the main branch and refuses files the ticket does not name. So a pull request of the line can never change the workflow that tests it. The repository's merge rule requires the test job, accepts it only from GitHub Actions, and allows no direct push.

## 4. Reviews by script (LFR-002, LFR-003)
**L-2. The approved design is also machine-readable.** Gate 2 of every product ends with `.assembly/design.json`: its modules (name, folders, which modules it may import), the tools and packages allowed, the names of keys, the tables and data formats. The architectural review compares the ticket with it. Reason: a script cannot compare a ticket with prose.

**L-3. The ticket format gains three sections:** `Module` (one name from `design.json`), `Uses` (tables, tools, packages, keys) and `Read` (existing files the coder needs to see). Every scenario also gets an `Example`: exact input and exact result. The formal review refuses a scenario without one, and the technical review looks for its result in the scenario's check. `Blocked by` now means merged, not released.

**L-4. Scenario checks are written before the ticket starts**, in `checks/<ticket id>/`, one test per scenario, named with the scenario id. They use the product only from outside (page, HTTP, command, produced file), never its inner code. The technical review runs them on the main branch. Each must run and fail on its assertion; a check that crashes, is skipped or passes already fails the review and goes to the architect at once, because a rework may not touch checks. Checks of tickets not yet merged run nowhere else.

**L-18. The reviews run twice, with the same scripts (LFR-017).** First over the whole backlog at the end of design, by one command; then on each ticket when it enters the line. Reason for the first: a fault found there is corrected once by the architect who still knows the design, and costs no rework and no coder tries. Reason for the second: merged tickets change the code. The second costs no tokens.
- **Scenario checks are written per release, not for the whole backlog before approval.** The owner may still change the backlog, and early checks would be written twice. So the backlog review looks at the examples and the line looks at the checks.
- **The AI reading** gets the specification, the backlog and the design, not the conversation that made them. Every note names the ticket and quotes the words. Reason: the trial ticket passed every rule we had and could still be read in two ways (`trials/coder/RESULT.md`). Not tried yet; the first product shows whether its notes are worth their tokens.

**L-5. Size limit:** at most 5 changed or new files, 6 scenarios, and 60 KB of files for the coder to read. Starting values; the scoreboard shows whether to move them.

**L-6. Rework:** the lower model gets the ticket and the list of failures, and returns the ticket. A script refuses it if the requirement ids, the scenarios or the goal changed. The ticket then starts again at the formal review.

| Review | Existing code | New |
| :--- | :--- | :--- |
| Formal | `checkReady` in `src/ready/script.ts` | blockers count when merged; the new sections |
| Technical | none | L-4, L-5, `Uses` exists or is declared |
| Architectural | `matches` in `src/merge/classify.ts` | files inside the module; `Uses` inside `design.json` |

## 5. The coder (LFR-005, LFR-007)
**L-7. One contract for every coder:** in go the ticket, the files under `Files to change` and `Read`, the product's context page, the code rules, the scenario checks to satisfy, and after a failure the last answer and the failed checks; out come whole files, or "cannot be done" with a reason. The default environment is a GitHub Actions job. The coder writes files and does nothing else: installing, testing, committing and merging are scripts, which use no tokens.

**L-8. Three levels (LFR-016), measured on one small ticket** (`trials/coder/RESULT.md`):

| | 1. Our script | 2. Antigravity agent | 3. Claude |
| :--- | :--- | :--- | :--- |
| How | One Gemini request per try, whole files back | Agent `antigravity-preview-09-2026`; files go in inline, changed files are read back | A Claude session of the owner's subscription, on the ticket's branch |
| Model | Tries 1 and 2: `gemini-3.5-flash-lite`. Try 3: `gemini-3.8-flash`, thinking low | Default; naming `gemini-3.8-flash` stopped it from starting | Chosen by the architect |
| Runs the checks itself | No | Yes, in Google's sandbox | Yes |
| Tokens measured | about 1,500 a first try, 2,250 a repair | 47,448 and 140,950 | not measured |
| Free limits, from the owner's table | 500 requests a day (Flash-Lite), 20 (Flash) | 100 requests a day, 100,000 tokens a minute | the subscription |
| Locked down | Holds only the model key | Only the code tool, network off, token cap, time limit, no key of ours | May change only the ticket's files; same tests and merge gate |

- **Why try 3 changes the model:** the cheap model repeated its own mistake in 10 of 10 repairs when the ticket was unclear. The stronger one repaired it in 2 of 2.
- **Why every scenario needs an example:** with an example of the exact result in the ticket, the same cheap model repaired the same mistake in 9 of 10.
- **Why thinking is low:** in single runs the stronger model used 5,175 to 11,819 tokens at its default and about 1,550 at low, and passed. Its paid price doubles on 1 January 2027 ([prices](https://ai.google.dev/gemini-api/docs/pricing)).
- **Why no ticket starts at level 2:** all three tries of level 1 cost about 6,000 tokens, one Antigravity run at least 47,000. Guessing which ticket is hard saves nothing until the scoreboard shows otherwise.
- **A busy model** (error 503, seen in 4 of 22 requests of one run) is asked again after a wait. It uses no try and no tokens.
- **Level 3 [try]** starts by hand at first: the ticket is marked `for-architect` and Claude is started on it. No schedule looks for such tickets, because an empty look also uses the subscription. How to start it without a person is decided after the first real case.
- **Weak point:** at level 3 Claude wrote the checks and may write the code. So the checks may not change in that pull request; a wrong check goes back through the reviews with its ticket.

With the network off, the Antigravity agent cannot install packages, so it may only be able to run part of the tests; the line's own tests decide in any case.

**L-9. Code rules** (absorbs the proposal in template pull request 11). Each product type gets a template with the rules already switched on:

| Rule | Checked by |
| :--- | :--- |
| Types, strict | TypeScript |
| Style | Prettier, ESLint |
| Function size, nesting and complexity | ESLint |
| Which module may import which | dependency-cruiser, generated from `design.json` |
| No unused code or packages | Knip |
| No new package outside `design.json` | the line |

Limits apply to new and changed files. The numbers live in the template, are changed only with the owner, and start from the tools' recommended settings. A rule no tool checks goes into `.assembly/not-checked.md`, and is shown in each pull request.

## 6. Tests of a pull request (LFR-004, LFR-006)
In this order; the first failure stops the run. Code written by a model runs only in jobs without secrets.
1. Only the named files changed; `checks/`, existing tests and rules untouched.
2. Style, types and the rules of L-9.
3. Unit tests.
4. Scenario checks of this ticket and of all merged tickets; Playwright for pages, against a copy started inside the job.
5. Accessibility of every page the ticket touches: axe-core inside Playwright. It finds only a part of accessibility faults, so the rest is on the "not checked" list.
6. Keys (Gitleaks), licences (allowed list), personal data (patterns).

The merge gate then proves that every test in the list ran on this exact version and none was skipped; a test that does not apply is listed as "not applicable" by product type. `LIFECYCLE.md` and `checks/` join the sensitive paths.

**L-10. AI reading for the first twenty tickets** (owner, 26 Dec 2026). One request to a free Gemini model with the diff and the ticket, after the tests. It writes one comment. The merge does not wait for it, the coder never sees it, and the architect uses it to find missing script checks.

## 7. UAT (LFR-008 to LFR-010)
**L-11. UAT for web products** is a named Cloudflare environment: a separate Worker with its own storage and keys, which Cloudflare requires to be set per environment ([docs](https://developers.cloudflare.com/workers/wrangler/environments/)). It holds invented data and test users only, reset by a script. The deploy job opens every main page. If the deploy or a page fails, the app reverts the merge and redeploys the previous version; this is one fix try.

**L-12. Two ways in, both closed to the public.**
- *Owner:* Cloudflare Access, with a code sent by e-mail.
- *Testers* **[try]**: a small "door" Worker at its own address. Each tester's brief holds a personal entry link. The door checks it, sets a cookie and passes the tester through to UAT. A link can be cancelled one by one and expires after 90 days.

Reason: Access lets machines in only with special request headers, and no page I read says that Google's browser agent can send them; its documented sign-in is by hand. A link works in any browser. The risk is a leaked link, which shows invented data only.

**L-13. Testers report through a form on the door** **[try]**: what they tried, what happened, what they expected, the page. The hourly run fetches new reports and files each as an issue `finding` for the architect. Testers need no GitHub access, and no GitHub key sits in the door. Report text is from outside, so it never reaches the coder. Reason: a form is something the agent's browser is documented to fill in; creating issues through its GitHub plugin is not documented.

The architect closes a finding with a reason, sends it back to design, or writes a check that repeats it and a ticket. A repeated report of a closed finding is linked to it.

**L-14. UAT for data products:** a second Cloudflare account with its own storage, catalog and invented or openly licensed sample data. Reason: the key that writes the data catalog is not limited to one bucket (`../data-platform/02_ARCH.md`, P-D1), so only a separate account keeps UAT away from production. A second account means its own sign-up and possibly a bill, so nothing is created before the owner's yes. P-D1's throwaway storage stays for the tests before the merge. Documents and reports: UAT is a closed page that shows the finished file.

## 8. Release, undo, watch (LFR-011 to LFR-013)
**L-15.** The owner presses one button, `release`, which names the commit now on UAT. GitHub's `production` environment lists the owner as required approver, and only the job behind that approval holds the production key. The script deploys that same commit, never newer code.

**L-16. Undo** is one button that runs Cloudflare's rollback to the version before. It does not bring data back, and Cloudflare refuses it when storage the old version needs is gone ([docs](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)). So a ticket may only add to a stored format; removing the old part is a separate later ticket that waits for the owner. The undo is tried on UAT before the first release.

**L-17. Watch:** an hourly run opens the main pages of production and files a finding after two failures in a row. The owner is notified and decides on the undo.

## 9. State, scoreboard and honesty (LFR-014, LFR-015)
- **States:** `inbox` (in review) > `ready` > `working` > `merged` > `uat` (closed, counts as finished). Side states: `waiting-owner`, `waiting-quota`, `for-architect`, `ignored`. `hold-architect` joins `for-architect`; `released` becomes a label of the release, not of the ticket.
- **Counters** gain `reworks`, `level`, `tries at this level` and `tokens`; `rejections` now counts only the owner's declines.
- **Scoreboard:** one issue in the template, rewritten by script after each ticket, with the numbers of LFR-014 per product, model and rule version.
- **Planted faults,** kept in `trials/`: a change outside the named files; a weakened test; a feature that ignores one scenario; a package with a forbidden licence together with a planted fake key. Each must be stopped by the test that is meant to stop it.
- **Repeat run:** one button runs the planted faults and the kept tickets on a throwaway branch. It runs when a rule, the coder setting or the model changes. It never merges.

## 10. What is tried first
In this order, each by hand and thrown away. Nothing that depends on a trial is built before the trial passes.

| Trial | Passes when | If it fails | Needs from the owner |
| :--- | :--- | :--- | :--- |
| 1. Coder (done 26 Dec) | One small ticket comes back as working files from each coder, within the free quota | Antigravity fails: own script. Both fail: the owner is asked about money | A Gemini API key |
| 2. Door and tester | A scheduled tester enters UAT with its computer off, does a task and sends the form | The scripted browser tests stay, a person tests UAT, and the design returns to the owner | One scheduled agent in his Google account |
| 3. One ticket through every station by hand | It reaches UAT | The failing station is redesigned | GitHub App, Cloudflare keys |

## 11. What happens to the approved line tickets
- **Dropped:** RDY-002 (AI check), REV-001 (AI review), REL-002's automatic release, IN-003 (a finding becomes a ticket by model).
- **Rewritten:** RUN-002, RUN-003, CHK-001 to CHK-003, MRG-002, REL-001, REL-003, REL-004, REP-001, PIL-001 to PIL-005, DPL-004, DPL-006.
- **Built code that changes:** ticket format, ready check, states and counters, scheduler (merged instead of released), sensitive paths, config.
- **Kept:** everything else. Gate 3 lists every ticket.

## 12. Requirement to design
| Requirement | Where |
| :--- | :--- |
| LFR-001 | L-9, L-14, section 6 |
| LFR-002, LFR-003 | section 4 |
| LFR-004, LFR-006 | section 6 |
| LFR-005 | L-7, section 9 |
| LFR-016 | L-7, L-8, section 9 |
| LFR-017 | L-18 |
| LFR-007 | L-7, L-9 |
| LFR-008 | L-11, section 3 |
| LFR-009 | L-14 |
| LFR-010 | L-12, L-13 |
| LFR-011, LFR-012, LFR-013 | section 8 |
| LFR-014, LFR-015 | section 9 |
