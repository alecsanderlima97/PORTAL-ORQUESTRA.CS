import sys,json,subprocess
k,voice,instr,text=sys.argv[1:5]
open(f"voz/{k}.txt","w").write(text)
body={"model":"gpt-4o-mini-tts","voice":voice,"input":text,"instructions":instr,"response_format":"wav"}
open(f"voz/_{k}.json","w").write(json.dumps(body))
r=subprocess.run(["curl","-s","-o",f"voz/{k}.wav","-w","%{http_code}","https://api.openai.com/v1/audio/speech","-H","Authorization: Bearer dummy","-H","Content-Type: application/json","-d",f"@voz/_{k}.json"],capture_output=True,text=True,stdin=subprocess.DEVNULL)
print(k,r.stdout)
