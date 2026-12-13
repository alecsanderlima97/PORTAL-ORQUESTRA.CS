import sys,json,base64,subprocess
out,prompt=sys.argv[1],open(sys.argv[2]).read(); refs=sys.argv[3:]
size="1088x1920"
if refs:
    cmd=["curl","-s","https://api.openai.com/v1/images/edits","-H","Authorization: Bearer dummy","-F","model=gpt-image-2","-F",f"size={size}","-F","quality=medium","--form-string",f"prompt={prompt}"]
    for r in refs: cmd+=["-F",f"image[]=@{r}"]
else:
    cmd=["curl","-s","https://api.openai.com/v1/images/generations","-H","Authorization: Bearer dummy","-H","Content-Type: application/json","-d",json.dumps({"model":"gpt-image-2","prompt":prompt,"size":size,"quality":"medium"})]
r=subprocess.run(cmd,capture_output=True,text=True); j=json.loads(r.stdout)
if "data" in j: open(out,"wb").write(base64.b64decode(j["data"][0]["b64_json"])); print("salvo",out)
else: print(r.stdout[:500])
