#!/usr/bin/env python3
"""Step 3: tests in the module that no issue in the repo refers to (by title or #number) -> uncited.json.
An uncited test is a candidate for missing requirements, not proof of one: someone has to read it."""
import collections, re
from common import config, gh_pages, save, test_results

c = config()
norm = lambda s: re.sub(r"\W+", " ", s).lower().strip()
issues = [i for i in gh_pages(f"repos/{c['repo']}/issues?state=all") if "pull_request" not in i]
text, numbers = norm(" ".join(i.get("body") or "" for i in issues)), {i["number"] for i in issues}
uncited, total = collections.defaultdict(list), 0
for path, full, title, status in test_results(c):
    if not re.match(c["test_scope_regex"], path):
        continue
    total += 1
    if norm(title) not in text and not any(int(n) in numbers for n in re.findall(r"#(\d+)\b", full)):
        uncited[path].append(title)
save(c, "uncited.json", uncited)
print(total, "tests,", sum(map(len, uncited.values())), "uncited in", len(uncited), "files")
