import json,sys,base64,subprocess
txt=open(sys.argv[1]).read(); out=sys.argv[2]; voz=sys.argv[3]
body={"contents":[{"parts":[{"text":txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voz}}}}}
if len(sys.argv)>4: body=json.load(open(sys.argv[4]))
open('_tts.json','w').write(json.dumps(body))
r=subprocess.run(["curl","-s","https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent","-H","x-goog-api-key: x","-H","Content-Type: application/json","-d","@_tts.json"],capture_output=True,text=True)
j=json.loads(r.stdout)
try: d=j["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
except Exception: print(r.stdout[:600]); sys.exit(1)
open(out+".pcm","wb").write(base64.b64decode(d))
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar","24000","-ac","1","-i",out+".pcm",out])
print("ok",out)
