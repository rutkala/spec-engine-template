import json,subprocess,sys
repo,root=sys.argv[1],int(sys.argv[2])
def gh(p):
    return json.loads(subprocess.check_output(["gh","api","-H","Accept: application/vnd.github+json",p+("&" if "?" in p else "?")+"per_page=100"]))
out=[];seen=set()
def walk(n,parent,depth):
    if n in seen:return
    seen.add(n)
    i=gh(f"repos/{repo}/issues/{n}")
    out.append(dict(n=n,parent=parent,depth=depth,state=i["state"],title=i["title"],labels=[l["name"] for l in i["labels"]],body_len=len(i.get("body") or ""),has_ac="- [" in (i.get("body") or ""),needs_decision=any(l["name"]=="needs decision" for l in i["labels"])))
    for s in gh(f"repos/{repo}/issues/{n}/sub_issues"):
        walk(s["number"],n,depth+1)
walk(root,None,0)
json.dump(out,open(sys.argv[3],"w"),indent=1)
print(len(out))
