"""Shared helpers. Config is one JSON file per audited module (see example.config.json)."""
import json, os, subprocess, sys

def config():
    if len(sys.argv) < 2:
        sys.exit(f"usage: {os.path.basename(sys.argv[0])} <config.json>")
    with open(sys.argv[1]) as f:
        c = json.load(f)
    c.setdefault("out", "audit-out")
    os.makedirs(c["out"], exist_ok=True)
    return c

def out(c, name):
    return os.path.join(c["out"], name)

def load(c, name):
    with open(out(c, name)) as f:
        return json.load(f)

def save(c, name, data):
    with open(out(c, name), "w") as f:
        json.dump(data, f, indent=1)

def gh(path):
    return json.loads(subprocess.check_output(["gh", "api", path]))

def gh_pages(path):
    """All items of a list endpoint, page by page."""
    page = 1
    while True:
        items = gh(f"{path}{'&' if '?' in path else '?'}per_page=100&page={page}")
        yield from items
        if len(items) < 100:
            return
        page += 1

def test_results(c):
    """(test file relative to app_dir, full name, title, status) from vitest/jest JSON reports."""
    for report in c["test_reports"]:
        with open(report) as f:
            r = json.load(f)
        for t in r["testResults"]:
            path = t["name"].split("/" + c["app_dir"].strip("/") + "/", 1)[-1]
            for a in t["assertionResults"]:
                yield path, a["fullName"], a["title"], a["status"]
