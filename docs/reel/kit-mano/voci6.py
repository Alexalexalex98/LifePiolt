# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E="Quante 0 .26 app .32 .52 servono, .56 1.12 per 1.44 1.52 una 1.6 1.68 sola 1.72 1.92 giornata? 1.96 2.68 Gli 2.88 3 impegni? 3.04 3.68 L’allenamento? 3.84 4.8 Il 4.96 5.04 pranzo? 5.12 5.72 E 5.92 6 i 6.08 6.12 soldi? 6.16 6.8 Quindi, 7.04 7.52 quante 7.68 8 app 8.12 8.24 servono? 8.4 8.8 E 9.2 9.28 tu, 9.36 9.76 quante 9.92 10.16 ne 10.24 10.32 usi 10.44 10.56 ancora? 10.64 11.2",T="Ci 0 .16 penso .28 .56 io! .64 .88 Oggi 1.2 1.44 ne 1.48 1.52 hai 1.6 1.68 quattro, 1.72 2.32 già 2.4 2.52 in 2.56 2.64 ordine. 2.72 3.12 Pronto: 3.44 4.08 diciannove 4.16 4.56 minuti! 4.72 5.28 Segnato! 5.44 6.24 Ancora 6.4 6.72 un 6.8 6.84 litro 6.88 7.12 d’acqua, 7.16 7.68 e 7.72 7.76 ci 7.84 7.92 sei. 8 8.48 Oggi 8.64 8.88 puoi 8.96 9.12 spendere 9.2 9.6 trentadue 9.68 10.16 franchi! 10.24 10.8 Una! 11.12 11.68",P=[('E', 0, 1.18, 0.03), ('E', 1.4, 2.8, 0.03), ('T', 0, 1.08, 0.16), ('E', 2.82, 3.78, 0.1), ('T', 1.12, 3.36, 0.1), ('E', 3.8, 4.9, 0.14), ('T', 3.4, 5.36, 0.1), ('E', 4.92, 5.86, 0.14), ('T', 5.4, 8.56, 0.1), ('E', 5.88, 6.96, 0.14), ('T', 8.6, 11.0, 0.1), ('E', 7.0, 9.05, 0.2), ('T', 11.05, 11.68, 0.3), ('E', 9.12, 11.2, 0.42)])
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
