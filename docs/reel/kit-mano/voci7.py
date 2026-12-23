# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E="Quali 0 .32 app .44 .56 ti .64 .72 servono, .88 1.44 per 1.52 1.6 organizzare 1.72 2.16 la 2.2 2.24 giornata? 2.32 2.88 Per 3.28 3.36 gli 3.44 3.48 impegni, 3.52 4.16 c’è 4.2 4.4 questa: 4.56 5.2 comodissima. 5.32 6.28 Per 6.48 6.64 allenarti, 6.76 7.44 potresti 7.52 7.84 usare 7.88 8.08 questa. 8.16 8.56 Per 8.88 9.04 mangiare 9.08 9.44 meglio, 9.56 10.08 questa. 10.28 10.96 Per 11.04 11.12 i 11.16 11.2 soldi, 11.28 12 ottima 12.16 12.56 questa. 12.72 13.04 E 13.36 13.52 per 13.6 13.68 non 13.76 13.84 dimenticare 13.92 14.4 niente, 14.48 15.12 anche 15.28 15.44 questa! 15.52 16 E 16.4 16.56 tu, 16.64 17.04 quante 17.08 17.36 ne 17.4 17.44 usi 17.52 17.68 ancora? 17.76 18.32",T="Oppure, 0 .72 faccio .8 1.04 tutto 1.12 1.44 io! 1.52 1.76 I 2.08 2.16 tuoi 2.2 2.32 impegni? 2.36 2.96 In 3.12 3.2 ordine. 3.28 3.84 L’allenamento? 4 4.72 Pronto. 4.96 5.44 Il 5.76 5.84 pranzo? 5.92 6.44 Segnato. 6.56 7.32 E 7.52 7.6 oggi 7.68 8 puoi 8.08 8.24 spendere 8.32 8.72 trentadue 8.8 9.28 franchi! 9.36 9.92 Te 10.16 10.24 ne 10.28 10.32 basta 10.4 10.72 una. 10.8 11.36",P=[('E', 0, 2.94, 0.03), ('E', 3.24, 6.2, 0.06), ('E', 6.47, 8.62, 0.06), ('E', 8.87, 10.66, 0.06), ('E', 10.98, 13.1, 0.06), ('E', 13.35, 16.06, 0.08), ('T', 0, 1.82, 0.28), ('T', 2.06, 3.74, 0.08), ('T', 3.97, 5.44, 0.08), ('T', 5.7, 7.18, 0.08), ('T', 7.5, 9.98, 0.08), ('T', 10.14, 11.24, 0.18), ('E', 16.39, 18.22, 0.35)])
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
