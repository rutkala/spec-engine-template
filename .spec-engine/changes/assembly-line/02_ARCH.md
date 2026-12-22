# Assembly line: Architecture (arc42 + C4)

Gate 2 (PLAN), complete draft, awaiting owner approval. Requirements: `01_SRS.md`. No code.
**ADR** = decided by the owner. **P** = proposed by the architect; approving this document approves it.

## 1. Introduction and goals
Build, check and release tickets without the owner (FR-001..015).
Quality goals in order (ADR-8): 1 safety of unattended merges, 2 recoverability, 3 saving free quota.
Stakeholders: owner (decides, approves), owner's agents (report), live testers (test the product).

## 2. Constraints
- GitHub Actions; Gemini API free tier only; public web app repos; one ticket per repo (SRS 2.5, U-01, U-02, U-05).
- Free quota is small and unpublished; daily quota resets at midnight Pacific ([docs](https://ai.google.dev/gemini-api/docs/rate-limits)). Unofficial readings: Flash about 20 requests a day, Flash-Lite about 500 ([source](https://www.aifreeapi.com/en/posts/google-gemini-api-free-tier)). Owner's numbers not yet seen.
- Events made with the default Actions token start no workflows, and it cannot write a personal Project board.
- Build mode: `ASSEMBLY_LINE` for products the line builds. The line's own first version is built in conversation (P-1): it cannot build itself.

## 3. Context (C4 level 1)
```mermaid
flowchart LR
  Owner -->|answers, approves, pause, stop| Line[Assembly line]
  Agents[Muse, live testers] -->|findings| Line
  Line <-->|issues, pull requests, board| GitHub
  Line <-->|prompt, files| Gemini[Gemini API free tier]
  Line -->|preview, release| CF[Cloudflare]
  CF --> App[Product web app]
  Agents -->|test| App
```

## 4. Solution strategy
- Scripts decide everything that can be decided by rule; a model is called only to write tickets, check a ticket, code and review (ADR-1).
- Code written by a model is never run in a job that holds a secret (P-2).
- State lives on GitHub (issues, labels, board); there is no database or server (P-3).
- One source of the line, used by repos at a pinned release (ADR-5).

## 5. Building blocks

### C4 level 2: containers
```mermaid
flowchart TB
  subgraph Template[spec-engine-template]
    WF[Shared workflows]
    TS[TypeScript scripts]
    STOP[Stop workflow and repo list]
  end
  subgraph Product[Product repo]
    CALL[Caller workflows]
    CFG[.assembly/config.json]
    ISS[Issues and labels]
    PR[Pull requests]
  end
  CALL --> WF --> TS
  TS --> CFG
  TS <--> ISS
  TS <--> PR
  TS --> Board[Project board]
  TS --> Gemini
  TS --> Cloudflare
```

### C4 level 3: components

| Component | Does | AI requests | Secrets |
| :--- | :--- | :--- | :--- |
| intake | Accepts items from listed accounts only; files others as ignored; closes and links duplicates | 0 (1 to compare wording) | app |
| prepare | Turns a finding into a ticket; turns a backlog file into issues | 1 per finding | Gemini, app |
| ready | Format, blockers, files, requirement trace, then a check against the spec; one repair | 1 (+1 repair) | Gemini, app |
| scheduler | Picks the next ticket by the order in FR-004; honours pause and stop | 0 | app |
| coder | Sends ticket and listed files; receives whole changed files | 1 per attempt | Gemini only |
| publisher | Writes the files to a branch, opens the pull request | 0 | app |
| checker | Tests, types, lint, licence list, personal data and secret scan | 0 | **none** |
| reviewer | Judges the diff against the ticket, including personal data | 1 | Gemini only |
| merge gate | Classifies the diff; merges, or requests the owner's review | 0 | app |
| release | Builds; deploys a Cloudflare preview; Playwright; deploys or reverts | 0 | Cloudflare (deploy job only) |
| board sync | Mirrors state to the board | 0 | board token |
| notifier | Mentions the owner when needed | 0 | app |

Each row that needs two kinds of secret is split into separate jobs. Scripts never pass the board token or the app key to a model.

## 6. Runtime view

### A ticket
```mermaid
sequenceDiagram
  participant S as scheduler
  participant R as ready
  participant C as coder
  participant K as checker
  participant V as reviewer
  participant M as merge gate
  participant D as release
  S->>R: next ticket
  R->>C: ready
  C->>K: branch and pull request
  loop up to 3 fix tries
    K-->>C: failed check log
  end
  K->>V: checks pass
  V-->>C: rejected (counts)
  V->>M: accepted
  M->>D: merged (sensitive: after owner approves)
  D->>D: preview, Playwright
  D-->>S: released, or reverted and retried (counts)
```

### States
`inbox` > `ready` > `working` > `merged` > `released` (closed). Side states: `waiting-owner` (sensitive change), `waiting-quota`, `hold-architect` (unready or uncovered), `for-architect` (2 rejections or 3 failed fixes), `ignored`.

### Failure paths
- Quota error: set `waiting-quota`; an hourly run resumes. No notification (FR-012).
- Failed preview: exact revert of the merge, one rejection, ticket back to `ready`. An exact revert does not count as a sensitive change (P-4).
- Owner declines: comment goes into the next coder prompt; one rejection (FR-009).
- Stop: stop workflow marks every listed repo stopped and cancels runs; each job re-checks before any write or deploy, so a merged change is held (FR-013). Pause only stops the scheduler.

## 7. Deployment view
- Workflows run on GitHub-hosted runners. No server.
- Product: a Cloudflare [Preview](https://developers.cloudflare.com/workers/previews/) (own resources) for checks, then a production deploy (ADR-2). The build job has no secrets; the deploy job only uploads the built output (P-5).
- Releases of the line are version tags in the template; a product repo names one (ADR-5).

## 8. Crosscutting concepts
- **Screens:** none of its own. The interface is issues, labels, pull requests, the board, notifications and three buttons: pause, resume, stop (ADR-6).
- **Data:** ticket = issue with fields goal, requirement ids, files to change, new files, acceptance scenarios, severity, blocked-by. Counters (rejections, fix tries, requests, outcome) live in one comment per issue that only the app writes; it stays forever (U-34). Duplicates link to the original.
- **Trust:** only items and comments from listed accounts are read (U-03, U-25, U-32). Repo variables and the account list are owner-only.
- **Sensitive changes (P-6):** `.github/`, `.assembly/`, `AGENTS.md`, `.spec-engine/`, test and release config, `package.json` scripts, changed or deleted test files, a licence outside the allow list, and the data format paths each repo lists in its config.
- **Errors:** an unexpected script error stops that ticket as `waiting-owner` with the log linked. Nothing is retried silently.
- **Identity:** GitHub App for code, classic project token for the board only (ADR-3).
- **Language:** TypeScript (ADR-4). Model names are settings, never in code (P-7).

## 9. Decisions

| ADR | Decision | Consequence |
| :--- | :--- | :--- |
| 1 | Own one-shot coder script | Predictable requests; tickets must name files |
| 2 | Cloudflare for preview and live | Token in each repo |
| 3 | GitHub App plus classic board token | Two credentials |
| 4 | TypeScript | Build step; Python audit scripts stay |
| 5 | Shared workflows, pinned release | Upgrades are deliberate |
| 6 | Pause and stop as workflow buttons | Stop cancels running work |
| 7 | Scripted Playwright checks | Visual breakage left to live testers |
| 8 | Safety, then recoverability, then quota | Extra checks win over speed |

## 10. Quality requirements

| Scenario | Expected |
| :--- | :--- |
| A change edits an existing test | Waits for the owner |
| A stranger comments instructions on a ticket | Never appears in a prompt |
| Preview check fails | Reverted without the owner; live unchanged |
| Stop pressed mid-ticket | No further write or deploy |
| Quota runs out | Resumes by itself |
| Twenty pilot tickets | At least 14 without the owner, nothing broken left live (U-36) |

## 11. Risks
- **Quota:** a ticket needs about 3 to 6 requests, more after rejections. At 20 a day that is a few tickets.
- **Weak coder:** a free model may miss the 14 of 20 bar.
- **Personal data:** a scan and a review reduce the risk, they cannot guarantee it.
- **Agent identity:** Muse posts from the owner's account; the live testers' account is not yet known. A listed account that is compromised can direct the line.
- **Scheduled workflows** in a quiet public repo are switched off by GitHub after 60 days.
- **Data changes:** reverting code does not revert data already written; that is why data formats wait for the owner.

## 12. Glossary
As in SRS 1.3. **Job:** one isolated step of a workflow. **Preview:** a separate copy on Cloudflare. **App:** the line's GitHub bot account.

## Open decisions

| Id | Decision |
| :--- | :--- |
| A-03 | Which models code, check and review. Needs the owner's real quota; it is a setting, so it does not change the design |

The pilot app's stack is decided in that app's own spec, not here.
