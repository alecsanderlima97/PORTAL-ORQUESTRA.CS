import json, subprocess, shutil
from pathlib import Path
R = Path("/tmp/claude-0/s/697411691370/scratchpad/hugo2")
narr = [["Na",0.081,0.161],["tribo",0.241,0.481],["do",0.561,0.641],["Hugo,",0.721,1.161],["fazer",1.281,1.521],["fogo",1.681,1.921],["era",2.001,2.081],["trabalho",2.161,2.561],["de",2.641,2.721],["família.",2.761,3.481],["O",3.681,3.721],["irmão",3.761,4.001],["Ugo",4.161,4.321],["esfregava",4.401,4.961],["pedra.",5.081,5.654],["O",5.708,5.761],["primo",5.841,6.161],["Ugo",6.321,6.481],["esfregava",6.561,7.041],["pedra.",7.121,7.761],["O",7.841,7.921],["dia",8.041,8.161],["inteiro.",8.241,9.321],["Pedra",10.081,10.321],["quebrada,",10.401,11.201],["mão",11.281,11.521],["cheia",11.601,11.841],["de",11.921,12.001],["bolha...",12.081,12.761],["e",12.801,12.961],["quase",13.041,13.441],["nada",13.521,13.761],["de",13.841,14.001],["fogo.",14.041,14.721],["Até",14.801,15.121],["que,",15.201,15.601],["numa",15.681,15.841],["noite,",15.921,16.481],["apareceu",16.561,16.961],["uma",17.041,17.201],["coisa",17.241,17.441],["estranha",17.521,18.001],["na",18.081,18.161],["caverna...",18.321,19.121],["e",19.321,19.361],["todas",19.441,19.761],["as",19.841,19.921],["fogueiras",19.961,20.321],["acenderam",20.401,20.881],["ao",21.001,21.121],["mesmo",21.201,21.521],["tempo.",21.681,22.321],
["Se",22.388,22.401],["a",22.441,22.481],["sua",22.561,22.641],["equipe",22.721,23.041],["ainda",23.121,23.281],["esfrega",23.361,23.601],["pedra",23.761,24.081],["pra",24.161,24.241],["fazer",24.281,24.481],["o",24.521,24.561],["trabalho",24.641,24.881],["andar...",25.001,25.521],["talvez",25.641,26.001],["falte",26.041,26.241],["uma",26.321,26.401],["máquina.",26.481,27.201],["Orquestra.cs",27.281,29.041]]
CUT = 22.36
def ff(*a): subprocess.run(["ffmpeg","-y","-v","error",*a],check=True)
for d in "BCD": (R/d).mkdir(exist_ok=True)
# B: narração parte 1
ff("-i",str(R/"narr.mp3"),"-t",str(CUT+0.3),str(R/"B/voz.mp3"))
(R/"B/palavras.json").write_text(json.dumps([w for w in narr if w[1]<CUT]))
for f in ["tribo.png","caos.png","virada.png"]:
    for d in "BD": shutil.copy(R/f, R/d/f)
(R/"B/cenas.json").write_text(json.dumps([
 {"img":"tribo.png","inicio":0,"fim":3.6,"zoom":[1.0,1.12],"pan":[0.5,0.2,0.5,0.45],"brasas":True},
 {"img":"tribo.png","inicio":3.6,"fim":5.7,"zoom":[1.5,1.6],"pan":[0.1,0.85,0.15,0.8],"brasas":True},
 {"img":"tribo.png","inicio":5.7,"fim":7.8,"zoom":[1.5,1.6],"pan":[0.9,0.85,0.85,0.8],"brasas":True},
 {"img":"tribo.png","inicio":7.8,"fim":10.05,"zoom":[1.3,1.1],"pan":[0.5,0.5,0.5,0.6],"brasas":True},
 {"img":"caos.png","inicio":10.05,"fim":12.8,"zoom":[1.0,1.15],"pan":[0.5,0.3,0.5,0.6],"brasas":True},
 {"img":"caos.png","inicio":12.8,"fim":14.75,"zoom":[1.4,1.55],"pan":[0.5,0.65,0.5,0.6],"brasas":True},
 {"img":"virada.png","inicio":14.75,"fim":19.2,"zoom":[1.0,1.35],"pan":[0.5,0.35,0.5,0.55]},
 {"img":"virada.png","inicio":19.2,"fim":CUT,"zoom":[1.2,1.0],"pan":[0.5,0.5,0.5,0.5],"brasas":True}]))
# D: narração parte 2
ff("-ss",str(CUT),"-i",str(R/"narr.mp3"),str(R/"D/voz.mp3"))
(R/"D/palavras.json").write_text(json.dumps([[w[0],round(w[1]-CUT,3),round(w[2]-CUT,3)] for w in narr if w[1]>=CUT]))
(R/"D/cenas.json").write_text(json.dumps([{"img":"virada.png","inicio":0,"fim":6.9,"zoom":[1.6,1.9],"pan":[0.5,0.52,0.5,0.52],"brasas":True}]))
# C: Hugo falando
shutil.copy(R/"hugo_fala.mp3", R/"C/voz.mp3")
shutil.copy(R.parent/"anime/hugo_sem_boca.png", R/"C/hugo_sem_boca.png")
shutil.copy(R.parent/"anime/fala.json", R/"C/fala.json")
(R/"C/palavras.json").write_text(json.dumps([["Uuuh...",1.2,1.5],["Máquina...",1.5,2.28],["boa.",2.32,3.32],["Ugo...",4.0,4.68],["gostar!",4.72,5.6]]))
