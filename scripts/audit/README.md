# Audit scripts (brownfield step 1, no AI)
Run in order: `crawl_issues.py <owner/repo> <root issue> out.json`, then `facts.py` (reads `out.json`, needs a local clone), then `render_facts.py` (writes `facts.md`). Paths to the clone and the scope regex are hard-coded for the my-house Building pilot and must be parameterised before reuse on another repo.
