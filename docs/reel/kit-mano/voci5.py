# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E="Cosa 0 .24 devi .32 .48 fare .56 .8 oggi, .92 1.36 per 1.4 1.44 rimetterti 1.52 1.92 in 2 2.08 forma? 2.28 2.72 Ogni 2.96 3.12 esercizio 3.2 3.76 ha 3.8 3.84 le 3.92 4 foto, 4.16 4.56 e 4.6 4.64 il 4.68 4.72 timer 4.8 5.28 ti 5.36 5.44 dice 5.56 5.68 quando 5.72 5.92 ripartire. 6 6.8 Non 7.04 7.2 sai 7.28 7.36 cosa 7.44 7.6 cucinare? 7.68 8.36 Parti 8.56 8.8 da 8.88 8.96 quello 9 9.12 che 9.2 9.28 hai 9.32 9.36 in 9.44 9.52 frigo. 9.56 10.08 A 10.24 10.4 fine 10.48 10.56 settimana, 10.64 11.28 vedi 11.36 11.56 cosa 11.6 11.76 ti 11.84 11.92 manca. 12.04 12.56 Allora, 12.8 13.52 tu 13.6 13.68 da 13.76 13.84 cosa 13.96 14.08 inizi? 14.16 14.8",T="Te 0 .06 lo .08 .14 preparo .16 .48 io! .56 .88 Dimmi 1.24 1.44 dove 1.52 1.68 ti 1.72 1.76 alleni 1.84 2.24 e 2.32 2.36 in 2.4 2.48 quali 2.56 2.72 giorni: 2.8 3.36 il 3.4 3.44 programma 3.52 4 si 4.08 4.16 adatta 4.2 4.48 a 4.56 4.64 te. 4.72 4.88 E 5.2 5.28 a 5.32 5.36 tavola? 5.44 6.04 Fai 6.24 6.4 una 6.48 6.56 foto 6.64 6.72 al 6.8 6.88 piatto: 6.92 7.52 ti 7.56 7.6 dico 7.68 7.84 le 7.88 7.92 calorie, 8 8.64 e 8.68 8.72 un 8.8 8.88 voto! 8.96 9.52 E 9.68 9.76 se 9.84 9.92 bevi 9.96 10.16 poco, 10.24 10.72 te 10.76 10.8 lo 10.88 10.92 ricordo! 10.96 11.52 Allenamento, 11.84 12.8 cibo, 12.84 13.36 acqua: 13.48 14 il 14.04 14.08 tuo 14.24 14.32 oggi 14.4 14.8 è 14.92 15.04 tutto 15.147 15.36 qui. 15.48 15.76",P=[('E', 0, 2.86, 0.03), ('T', 0, 0.92, 0.16), ('T', 1.16, 5.08, 0.12), ('E', 2.9, 6.96, 0.18), ('T', 5.14, 6.14, 0.2), ('T', 6.18, 9.6, 0.1), ('E', 6.98, 8.46, 0.2), ('E', 8.5, 10.17, 0.1), ('T', 9.62, 11.66, 0.18), ('E', 10.18, 12.68, 0.2), ('T', 11.76, 15.76, 0.2), ('E', 12.74, 14.8, 0.3)])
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
