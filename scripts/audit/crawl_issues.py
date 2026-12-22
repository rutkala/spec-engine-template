#!/usr/bin/env python3
"""Step 1: the issue tree under the module's root issue -> issues.json."""
from common import config, gh, gh_pages, save

c = config()
repo, rows, seen = c["repo"], [], set()

def walk(n, parent, depth):
    if n in seen:
        return
    seen.add(n)
    i = gh(f"repos/{repo}/issues/{n}")
    rows.append(dict(n=n, parent=parent, depth=depth, state=i["state"], title=i["title"],
                     labels=[l["name"] for l in i["labels"]], body=i.get("body") or ""))
    for s in gh_pages(f"repos/{repo}/issues/{n}/sub_issues"):
        walk(s["number"], n, depth + 1)

walk(c["root_issue"], None, 0)
save(c, "issues.json", rows)
print(len(rows), "issues")
