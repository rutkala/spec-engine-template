import json,re,collections,subprocess
F=json.load(open("facts.json"));d=F["issues"];by={x["n"]:x for x in d}
files=subprocess.check_output(["git","-C","/tmp/mh","ls-files","app/src"],text=True).split()
def cites(x):
    s=set()
    for m in re.findall(r"app/src/[\w./\-\[\]]+",x["body"]):
        m=m.rstrip(".,)`/")
        s|={f for f in files if f==m or f.startswith(m+"/")}
    return s
kids=collections.defaultdict(list)
for x in d: kids[x["parent"]].append(x)
L=["# Building: inventory facts (generated, no AI)","",
"Source: GitHub Issues under #197 and the code at the commit below. Every number is a count from a script; nothing here is interpreted.","",
f"- Issues crawled: {len(d)} (levels: category 1, item types 2, features, atomic items)",
f"- Atomic items: {sum(1 for x in d if x['depth']==3)} ({sum(1 for x in d if x['depth']==3 and x['state']=='closed')} closed, {sum(1 for x in d if x['depth']==3 and x['state']=='open')} open)",
f"- Open issues labelled `needs decision`: {sum(x['needs_decision'] for x in d)}",
f"- Code files in Building scope (types/floorplan, types/model, types/room, types/section, kernel/building, shell/rooms, engine/rules.ts): {F['scope']}",
f"- Of those, cited by path in at least one Building issue: {F['cited']}; not cited: {len(F['orphans'])}","",
"## Features","","| Feature | Issue | State | Items closed/open | needs decision | Files cited | Test files cited |","|---|---|---|---|---|---|---|"]
for x in d:
    if x["depth"]==2:
        it=[k for k in kids[x["n"]]]
        fs=set()
        for k in it+[x]: fs|=cites(by[k["n"]])
        t=sum(1 for f in fs if ".test." in f)
        L.append(f"| {x['title']} | #{x['n']} | {x['state']} | {sum(1 for k in it if k['state']=='closed')}/{sum(1 for k in it if k['state']=='open')} | {sum(k['needs_decision'] for k in it+[x])} | {len(fs)} | {t} |")
L+=["","## Open issues needing a decision",""]
for x in d:
    if x["needs_decision"]: L.append(f"- #{x['n']} {x['title']}")
L+=["","## Code in Building scope not cited by any Building issue (by path)",""]
for f in F["orphans"]: L.append(f"- `{f}`")
open("facts.md","w").write("\n".join(L)+"\n")
print("\n".join(L[:40]))
