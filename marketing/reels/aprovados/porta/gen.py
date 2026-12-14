import sys,json,base64,subprocess
out,prompt=sys.argv[1],open(sys.argv[2]).read(); refs=[r for r in sys.argv[3:] if not r.startswith("--")]
size="1088x1920"; bg="opaque"
for a in sys.argv[3:]:
    if a.startswith("--size="): size=a[7:]
    if a=="--transp": bg="transparent"
if refs:
    cmd=["curl","-s","https://api.openai.com/v1/images/edits","-H","Authorization: Bearer dummy","-F","model=gpt-image-2","-F",f"size={size}","-F","quality=medium","--form-string",f"prompt={prompt}"]
    if bg=="transparent": cmd+=["-F","background=transparent"]
    for r in refs: cmd+=["-F",f"image[]=@{r}"]
else:
    d={"model":"gpt-image-2","prompt":prompt,"size":size,"quality":"medium"}
    if bg=="transparent": d["background"]="transparent"
    cmd=["curl","-s","https://api.openai.com/v1/images/generations","-H","Authorization: Bearer dummy","-H","Content-Type: application/json","-d",json.dumps(d)]
r=subprocess.run(cmd,capture_output=True,text=True,stdin=subprocess.DEVNULL); j=json.loads(r.stdout)
if "data" in j: open(out,"wb").write(base64.b64decode(j["data"][0]["b64_json"])); print("salvo",out)
else: print(r.stdout[:500])
