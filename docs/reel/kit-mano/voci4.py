# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E='Quanto 0 .32 puoi .36 .48 spendere .56 .96 oggi, 1.04 1.6 senza 1.68 1.92 pentirtene 2 2.56 a 2.6 2.64 fine 2.76 2.88 mese? 2.92 3.44 Casa, 3.68 4.24 spesa, 4.32 4.96 abbonamenti: 5.04 6.08 vedi 6.16 6.4 subito 6.48 6.8 dove 6.88 7.04 vanno 7.08 7.28 i 7.32 7.36 tuoi 7.4 7.52 soldi. 7.6 8.32 Metti 8.36 8.64 un 8.68 8.72 limite 8.8 9.2 a 9.28 9.36 ogni 9.44 9.6 categoria. 9.68 10.4 E 10.56 10.64 un 10.72 10.8 voto 10.88 11.28 ti 11.36 11.44 dice 11.56 11.68 come 11.76 11.84 stai 11.92 12.08 andando. 12.16 12.88 Allora, 13.12 13.84 tu 13.96 14.08 quanto 14.32 14.56 puoi 14.6 14.72 spendere 14.8 15.2 oggi? 15.28 15.84',T="Te 0 .12 lo .16 .22 dico .24 .427 io! .48 .8 Carica .88 1.52 l'estratto 1.547 1.92 conto: 2 2.64 le 2.68 2.72 spese 2.8 3.2 si 3.28 3.44 dividono 3.52 3.84 da 3.88 3.92 sole. 4 4.48 E 4.64 4.72 le 4.76 4.8 bollette? 4.88 5.44 Ti 5.76 5.84 mostro 5.96 6.24 quanto 6.32 6.72 e 6.88 6.96 quando, 7.04 7.6 prima 7.68 7.84 che 7.92 8 scadano. 8.08 8.56 Se 8.88 8.96 stai 9.04 9.2 per 9.24 9.28 superarlo, 9.36 10.08 ti 10.12 10.16 avviso! 10.24 10.88 Poi 11.04 11.28 tolgo 11.44 11.68 spese 11.76 12 fisse 12.08 12.4 e 12.56 12.64 risparmi, 12.76 13.44 e 13.48 13.52 ti 13.6 13.68 dico 13.76 13.92 quanto 14 14.24 ti 14.32 14.4 resta 14.56 14.8 ogni 14.88 15.12 giorno. 15.2 15.84",P=[('E', 0, 3.5, 0.03), ('T', 0, 0.86, 0.2), ('T', 0.86, 4.54, 0.12), ('E', 3.63, 8.34, 0.18), ('T', 4.6, 8.62, 0.22), ('E', 8.34, 10.45, 0.2), ('T', 8.84, 10.94, 0.12), ('E', 10.5, 12.94, 0.2), ('T', 11, 13.46, 0.2), ('T', 13.46, 15.84, 0.12), ('E', 13.06, 15.84, 0.32)])
def pw(s):a=s.split();return [(a[i],float(a[i+1]),float(a[i+2])) for i in range(0,len(a),3)]
E=rd(D+'/enea.mp3');T=rd(D+'/theia.mp3');lv=lambda x:np.sqrt(np.mean(x[np.abs(x)>.02]**2));T=T*lv(E)/lv(T);EW,TW=pw(X['E']),pw(X['T'])
O=np.zeros(SR*40);W=[];cur=0
for v,a,b,g in X['P']:
    Y,LW=(E,EW) if v=='E' else (T,TW);x=Y[int(a*SR):int(b*SR)].copy();f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    p=cur+g;i=int(p*SR);O[i:i+len(x)]+=x;cur=p+len(x)/SR;W+=[dict(t=w,s=round(p+s-a,3),e=round(p+e-a,3)) for w,s,e in LW if a-.01<=s<b]
assert len(W)==len(EW)+len(TW)
Z=round(W[-1]['e']+.75,2);dur=round(Z+1.9,1)
e=np.convolve(np.abs(O),np.ones(882)/882,'same')+1e-4;O=np.tanh(O*np.minimum(3,(.16/np.maximum(e,.02))**.45)*1.25)
w=wave.open(D+'/voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
open(D+'/words.js','w').write('const W='+json.dumps(W,ensure_ascii=False)+f',FINE={Z}');open(D+'/dur.txt','w').write(str(dur));print(D,dur,[(i,w['t'],w['s']) for i,w in enumerate(W)])
