#!/usr/bin/env python3
"""Step 1: issues.json + the clone -> facts.md. Counts only, nothing interpreted."""
import collections, re, subprocess
from common import config, load, out

c = config()
rows = load(c, "issues.json")
git = lambda *a: subprocess.check_output(["git", "-C", c["clone"], *a], text=True)
files = git("ls-files").split()
scope = [f for f in files if re.match(c["scope_regex"], f)]
kids = collections.defaultdict(list)
for r in rows:
    kids[r["parent"]].append(r)
leaf = [r for r in rows if r["depth"] >= 2 and not kids[r["n"]]]
needs = [r for r in rows if c.get("needs_decision_label", "needs decision") in r["labels"]]
L = [f"# {c['module']}: inventory facts (generated, no AI)", "",
     f"Source: issues under #{c['root_issue']} and commit `{git('rev-parse', 'HEAD').strip()}`.", "",
     f"- Issues: {len(rows)}",
     f"- Leaf items: {len(leaf)} ({sum(r['state'] == 'closed' for r in leaf)} closed)",
     f"- Labelled needs-decision: {len(needs)}",
     f"- Code files in scope (`{c['scope_regex']}`): {len(scope)}", "",
     "## Features", "", "| Feature | Issue | State | Items closed/open |", "|---|---|---|---|"]
for r in rows:
    if r["depth"] == 2:
        k = kids[r["n"]]
        L.append(f"| {r['title']} | #{r['n']} | {r['state']} | {sum(x['state'] == 'closed' for x in k)}/{sum(x['state'] == 'open' for x in k)} |")
L += ["", "## Needs a decision", ""] + [f"- #{r['n']} {r['title']}" for r in needs]
open(out(c, "facts.md"), "w").write("\n".join(L) + "\n")
print("wrote", out(c, "facts.md"))
