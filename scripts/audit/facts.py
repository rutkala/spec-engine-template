import json,subprocess,re,sys,os,collections
repo="myhouseproject/my-house"; mh="/tmp/mh"
d=json.load(open("bld-issues.json"))
def body(n): return json.loads(subprocess.check_output(["gh","api",f"repos/{repo}/issues/{n}"])).get("body") or ""
files=subprocess.check_output(["git","-C",mh,"ls-files","app/src"],text=True).split()
fset=set(files)
scope=[f for f in files if re.match(r"app/src/(types/(floorplan|model|room)|kernel/building|shell/rooms|types/section)/",f) or f=="app/src/engine/rules.ts"]
refs=collections.defaultdict(set); prs=collections.defaultdict(set)
rows=[]
for x in d:
    b=body(x["n"]); x["body"]=b
    for m in re.findall(r"app/src/[\w./\-\[\]]+",b):
        m=m.rstrip(".,)`")
        hit=[f for f in files if f==m or f.startswith(m.rstrip("/")+"/")]
        for f in hit: refs[x["n"]].add(f)
    x["prs"]=sorted(set(re.findall(r"(?:PR|pull/|#)(\d{2,4})\b",b)))
    x["unref_paths"]=[m for m in set(re.findall(r"app/src/[\w./\-\[\]]+",b)) if not any(f==m.rstrip('.,)`') or f.startswith(m.rstrip('.,)`/')+'/') for f in files)]
cited=set().union(*refs.values()) if refs else set()
orph=[f for f in scope if f not in cited and not f.endswith(".snap")]
json.dump(dict(issues=d,orphans=orph,scope=len(scope),cited=len(cited&set(scope))),open("facts.json","w"))
print("scope files",len(scope),"cited by an issue",len(cited&set(scope)),"orphan",len(orph))
print("issues citing nonexistent paths:",sum(1 for x in d if x["unref_paths"]))
print(collections.Counter(os.path.dirname(f) for f in orph).most_common(15))
