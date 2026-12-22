import subprocess,numpy as np,json,wave
SR=44100
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
E=rd('02-ciao-theia/enea.mp3');T=rd('02-ciao-theia/theia.mp3');rms=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean());T=T*rms(E)/rms(T)
EW=[("Sei",0,.24),("a",.28,.32),("letto.",.36,.88),("E",1.12,1.36),("ti",1.44,1.6),("torna",1.68,1.9),("in",1.92,1.98),("mente",2,2.272),("tutto.",2.32,2.8),("La",3,3.24),("bolletta!",3.28,4.16),("Il",4.32,4.4),("dentista!",4.48,5.32),("Quella",5.44,5.68),("mail!",5.92,6.44),("Non",6.72,6.88),("è",6.96,7.04),("colpa",7.12,7.36),("tua.",7.4,7.88),("Hai",8.08,8.24),("solo",8.28,8.48),("troppe",8.56,8.88),("cose",8.92,9.12),("in",9.2,9.28),("testa.",9.44,9.92),("Le",10.16,10.24),("scrivi:",10.32,10.92),("dentista,",11.12,12.027),("venerdì",12.053,12.48),("alle",12.6,12.72),("quindici.",12.76,13.48),("E",13.76,13.84),("domani?",13.92,14.6),("Tu",14.88,15.04),("pensi",15.147,15.36),("a",15.4,15.44),("vivere.",15.52,16.16),("Lei",16.4,16.88),("è",16.92,16.96),("al",17.04,17.12),("tuo",17.16,17.28),("fianco.",17.36,18),("Link",18.24,18.48),("in",18.56,18.64),("bio.",18.76,19.12)]
TW=[("Ciao,",0,.48),("sono",.56,.72),("Theia.",.8,1.2),("Ti",1.44,1.52),("do",1.56,1.6),("una",1.68,1.76),("mano!",1.84,2.32),("Fatto!",2.48,3.12),("E",3.28,3.32),("ti",3.36,3.44),("avviso",3.52,3.76),("prima.",3.84,4.24),("Cinque",4.56,4.8),("impegni.",4.88,5.56),("Si",5.68,5.76),("parte",5.84,6.16),("alle",6.24,6.32),("otto.",6.52,6.96)]
# (voce, da, a, dove va nel video)
C=[('E',0,6.6,.05),('E',6.6,10.06,6.65),('T',0,1.34,10.95),('T',1.36,2.42,12.38),('E',10.08,13.64,13.75),('T',2.42,3.22,17.35),('T',3.22,4.42,18.5),('E',13.68,14.78,19.95),('T',4.48,5.62,21.05),('T',5.62,7,22.3),('E',14.8,18.14,25.0),('E',18.16,19.2,28.6)]
O=np.zeros(int(SR*30.6));W=[]
for v,a,b,p in C:
    s=(E if v=='E' else T)[int(a*SR):int(b*SR)].copy();f=int(.012*SR);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);i=int(p*SR);O[i:i+len(s)]+=s
    W+=[dict(t=w,s=round(x-a+p,3),e=round(y-a+p,3)) for w,x,y in(EW if v=='E' else TW) if x>=a-.001 and x<b]
w=wave.open('02-ciao-theia/voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
json.dump(W,open('02-ciao-theia/w.json','w'));open('02-ciao-theia/words.js','w').write('const W='+json.dumps(W,ensure_ascii=False));print(len(W),W[25],W[45],W[60])
