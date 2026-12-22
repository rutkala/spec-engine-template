# Assembly line: Architecture (arc42 + C4)

Gate 2 (PLAN), in progress. Requirements: `01_SRS.md`. No code.
`A-nn` marks an open architecture decision. Sections are filled as decisions are made.

## 1. Goals
Build, check and release tickets without the owner (FR-001..015). Top quality goals, ranking not yet confirmed (A-01): safety of unattended merges, staying inside the free quota, recoverability.

## 2. Constraints
From the SRS: GitHub Actions, Gemini API free tier only, public web app repos, one ticket per repo at a time.

Found while planning (checked 2026-12-22):
- **Free quota is small.** Google publishes no numbers; they are shown per project at aistudio.google.com/rate-limit and daily ones reset at midnight Pacific ([docs](https://ai.google.dev/gemini-api/docs/rate-limits)). Third-party readings from Sep/Oct 2026, not official: Flash models about 20 requests a day, Flash-Lite about 500 ([source](https://www.aifreeapi.com/en/posts/google-gemini-api-free-tier)). The owner's real numbers: not yet seen.
- **Consequence:** an agent that loops (many requests per ticket) would finish about one ticket a day or fewer on Flash. A script that makes one request per step (readiness check, code, each fix, review: 3 to 6 per ticket) fits about 3 to 6.
- Events made with the default Actions token do not start other workflows, so stages need explicit dispatch or an app token (flow review C7).
- The default Actions token cannot write to a user-level Project board (FR-015), so a stored app or personal token is needed.

## 3. Context (C4 level 1)
```mermaid
flowchart LR
  Owner -->|answers, approves, pauses| Line[Assembly line]
  Agents[Muse, live testers] -->|findings| Line
  Line <-->|issues, board, pull requests| GitHub
  Line <-->|prompts, code| Gemini[Gemini API free tier]
  Line -->|preview, release| App[Product web app]
  Agents -->|test| App
```

## 9. Decisions
- **ADR-1 (A-02, owner, 2026-12-22):** own one-shot script: ticket and its files in, whole change out, one request. Consequences: predictable 3 to 6 requests per ticket; every ticket must name its files; we maintain the script.
- **ADR-2 (A-04, owner, 2026-12-22):** Cloudflare hosts preview and live. Consequences: built-in preview addresses; each repo needs a Cloudflare token as a secret.
- **ADR-3 (A-08, owner, 2026-12-22):** a GitHub App for code and pull requests, plus a classic token with project scope used only for the board. Consequences: two credentials; the broad token never reaches the coder.
- **ADR-4 (A-06, owner, 2026-12-22):** the line's scripts are TypeScript. Consequences: same language as the web apps; needs a build step; the existing Python audit scripts stay as they are.
- **ADR-5 (A-09, owner, 2026-12-22):** repos call shared workflows kept in the template repo, pinned to a tagged release. Consequences: one source; a bad release stays contained; upgrades are deliberate.
- **ADR-6 (A-10, owner, 2026-12-22):** pause and stop are buttons that run workflows; stop also cancels runs already going. Consequences: stops work at once; one more thing to build, found under Actions.
- **ADR-7 (A-07, owner, 2026-12-22):** preview checks are scripted Playwright tests. Consequences: repeatable and free of model quota; purely visual breakage is left to the live testers.
- **ADR-8 (A-01, owner, 2026-12-22):** quality goals rank safety, then recoverability, then saving quota.

## Open decisions
| Id | Decision |
| :--- | :--- |
| A-03 | Which models do coding, checking and review (depends on the real quota) |
| A-05 | Language and stack of the new pilot app |

The list grows as sections are written. Sections 4 to 12 and C4 levels 2 and 3 are not written yet.
