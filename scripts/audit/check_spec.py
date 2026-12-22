#!/usr/bin/env python3
"""Gate: every `observed` scenario in the spec names evidence that exists (a file in the clone, or an issue).
Exit code 1 lists the scenarios that fail."""
import os, re, sys
from common import config

c = config()
spec = open(c["spec"]).read()
bad, count = [], 0
for block in re.split(r"\n(?=### )", spec):
    head = block.split("\n", 1)[0]
    if not head.startswith("### ") or "`observed`" not in head:
        continue
    count += 1
    m = re.search(r"^Evidence: (.*)$", block, re.M)
    paths = re.findall(r"`([^`]+/[^`]+)`", m[1]) if m else []
    exists = lambda p: any(os.path.isfile(os.path.join(c["clone"], base, p)) for base in ("", c["app_dir"]))
    if not m or not (paths and all(map(exists, paths)) or re.search(r"#\d+", m[1])):
        bad.append(head)
print(count, "observed scenarios,", len(bad), "without valid evidence")
print("\n".join(bad))
sys.exit(1 if bad else 0)
