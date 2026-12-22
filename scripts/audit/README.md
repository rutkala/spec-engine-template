# Audit scripts (brownfield mode, no AI)

Copy `example.config.json`, one per audited module. Needs `gh` (authenticated), `git`, a clone of the product repo and a JSON test report (`vitest run --reporter=json --outputFile=...`, or the same format from Jest).

| Order | Script | Output |
|---|---|---|
| 1 | `crawl_issues.py cfg.json` | `issues.json`: the issue tree under the module's root issue |
| 2 | `render_facts.py cfg.json` | `facts.md`: counts only |
| 3 | `verify_tests.py cfg.json` | `verify.json`: cited tests that exist and pass; closed items without one |
| 4 | `uncited_tests.py cfg.json` | `uncited.json`: tests no issue refers to |
| 5 | `check_spec.py cfg.json` | fails if an `observed` scenario has no existing evidence |

Writing the scenarios and reading uncited tests is AI work; asking the owner is step 5 of AGENTS.md section 3b.

Do not detect unspecified code by matching file paths cited in issues: folder-level citations make it meaningless (tried in the first pilot and dropped).
