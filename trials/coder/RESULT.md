# TRY-001: result of 26 Dec 2026

One small ticket (`ticket.md`), four scenario checks, the free Gemini API key of the owner. One finished run per row, so this shows what is possible, not how often it succeeds.

| Coder | Model | Checks passed | Minutes | Tokens | Requests | Run |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Antigravity | default (not named) | 4 of 4 | 2.3 | 47,448 | 1 | [link](https://github.com/rutkala/spec-engine-template/actions/runs/51953809526) |
| Antigravity | gemini-3.5-flash-lite | 4 of 4 | 1.5 | 140,950 | 1 | [link](https://github.com/rutkala/spec-engine-template/actions/runs/51954249177) |
| Own script | gemini-3.8-flash | 4 of 4 | 3.2 | 11,819 | 1 | [link](https://github.com/rutkala/spec-engine-template/actions/runs/51949621086) |
| Own script | gemini-3.5-flash-lite | 3 of 4 | 0.1 | 1,563 | 1 | [link](https://github.com/rutkala/spec-engine-template/actions/runs/51954181940) |
| Antigravity | gemini-3.8-flash, named | none: no step in 10 and 12 minutes, cancelled | | | 2 | [first](https://github.com/rutkala/spec-engine-template/actions/runs/51950042773), [second](https://github.com/rutkala/spec-engine-template/actions/runs/51951261668) |

"Requests" counts the runs this script started. How Google counts them toward its limits is not known. No run met a quota error.

## What was learned
- **The agent can be locked down as the design asks.** Google's answer repeats the settings: only the code tool, network disabled, token cap. A run past its time was cancelled.
- **Do not name `gemini-3.8-flash` for the agent.** A probe changed one setting at a time on a tiny task: every other setting finished within 141 seconds, this one never started. The line needs its own time limit in any case.
- **The agent runs the checks itself and repairs its work.** That is the likely reason why the cheapest model passed all checks as an agent and not in one request. It used about 90 times the tokens for it.
- **An unclear scenario got through.** S-T-1-2 says "10% is taken off, rounded half up" and does not say whether the discount or the total is rounded. The failed run rounded the discount. The check, which the coder also received, settles it, but the ticket should have. No review script would have found this.
- **A code rule without a check was broken.** The first row prints a stack trace for unreadable input, although the rules forbid it. No check covered it, so it passed.

## Tokens: unclear ticket, clear ticket, repair
Asked by the owner's goal of 26 Dec: spend as few tokens as possible. Same ticket and checks, one request each. The clear ticket (`ticket-clear.md`) differs in one line: it says what is rounded and gives an example (100.05 gives 90.05). A repair starts from the real failed answer above and its failed check. Runs: [first](https://github.com/rutkala/spec-engine-template/actions/runs/52002643136), [second](https://github.com/rutkala/spec-engine-template/actions/runs/52003384779). Four requests of the first run got "busy" (503) and are not counted.

| Model | Task | Passed | Tokens each |
| :--- | :--- | :--- | :--- |
| gemini-3.5-flash-lite | first try, unclear ticket | 5 of 5 (and 0 of 1 above) | about 1,580 |
| gemini-3.5-flash-lite | first try, clear ticket | 10 of 11 | about 1,500 |
| gemini-3.5-flash-lite | repair, unclear ticket | **0 of 10** | about 2,240 |
| gemini-3.5-flash-lite | repair, clear ticket | **9 of 10** | about 2,250 |
| gemini-3.8-flash | first try, thinking medium (its default) | 2 of 2 | 5,175 and 6,115 |
| gemini-3.8-flash | first try, clear ticket, thinking low | 2 of 2 | 1,574 and 1,540 |
| gemini-3.8-flash | repair, unclear ticket, thinking low | 2 of 2 | 2,227 and 2,229 |

Clear first tries and both kinds of repair ran with thinking low and at the default of the cheap model. It made no visible difference.

- **A clear ticket did not measurably help the first try. It decided the repair.** Shown its own answer and the failed check, the cheap model repeated the same mistake every time until the ticket held an example.
- **The one failed clear try was a typing error** (`jas` in the middle of a line), so a cheap model also fails by chance.
- One small ticket. It says nothing about larger ones.

## Decision
Three levels (owner, 26 Dec): our script first, Antigravity when its tries are used, then Claude. Design L-8 holds the settings. This replaces "Antigravity first".
