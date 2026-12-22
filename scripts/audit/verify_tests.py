#!/usr/bin/env python3
"""Step 3: do the tests that closed items cite as evidence exist and pass? -> verify.json."""
import collections, re
from common import config, load, save, test_results

c = config()
norm = lambda s: re.sub(r"\W+", " ", s).lower().strip()
tests = collections.defaultdict(list)
for path, full, title, status in test_results(c):
    tests[path].append((norm(full), status, full))
rows = load(c, "issues.json")
parents = {r["parent"] for r in rows}
prefix = c["app_dir"].strip("/") + "/"
result = {}
for r in rows:
    if r["state"] != "closed" or r["n"] in parents:
        continue
    found = []
    for line in r["body"].split("\n"):
        m = re.match(r"- \[`([^`]+)`\]\([^)]*\)(?: › (.*))?", line.strip())
        if not m or ".test." not in m[1]:
            continue
        path, name = m[1].removeprefix(prefix), m[2]
        hits = [t for t in tests.get(path, []) if name and norm(name) in t[0]]
        state = "missing-file" if path not in tests else "not-found" if not hits else "fail" if any(h[1] != "passed" for h in hits) else "pass"
        found.append([state, path, name])
    # a test that names the issue number counts as evidence too
    for path, ts in tests.items():
        if any(s == "passed" and re.search(rf"#{r['n']}\b", full) for _, s, full in ts):
            found.append(["pass", path, f"#{r['n']}"])
    result[r["n"]] = found
save(c, "verify.json", result)
print(collections.Counter(e[0] for v in result.values() for e in v))
print("closed items without a passing test:", [n for n, v in result.items() if not any(e[0] == "pass" for e in v)])
