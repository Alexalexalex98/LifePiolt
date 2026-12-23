# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E='Hai 0 .24 il .28 .32 frigo .4 .64 pieno, .72 1.28 e 1.32 1.36 non 1.44 1.52 sai 1.6 1.76 cosa 1.88 2 cucinare? 2.04 2.76 Fai 2.96 3.12 una 3.2 3.28 foto 3.36 3.52 allo 3.6 3.68 scontrino. 3.72 4.44 Il 4.64 4.72 petto 4.8 4.96 di 5.04 5.12 pollo, 5.2 5.68 le 5.72 5.76 uova, 5.84 6.32 i 6.36 6.4 pomodori: 6.48 7.36 tutto 7.44 7.6 in 7.68 7.76 frigo, 7.8 8.32 con 8.4 8.48 un 8.52 8.56 tocco! 8.64 9.24 E 9.44 9.52 stasera, 9.6 10.32 cosa 10.4 10.56 mangio? 10.64 11.12 E 11.52 11.6 tu, 11.68 12.08 cosa 12.2 12.32 cucini 12.36 12.72 stasera? 12.8 13.4',T='Lo 0 .12 leggo .16 .4 io! .48 .8 Con 1.28 1.44 quello 1.48 1.68 che 1.72 1.76 avevi 1.84 2.08 già, 2.16 2.56 puoi 2.6 2.72 cucinare 2.76 3.2 subito 3.36 3.68 questi 3.8 4 piatti. 4.08 4.88 Vuoi 4.92 5.04 mettere 5.12 5.36 su 5.44 5.52 muscoli, 5.6 6.24 e 6.28 6.32 oggi 6.4 6.64 ti 6.68 6.72 mancano 6.8 7.12 proteine? 7.2 8 Allora, 8.08 8.64 ti 8.72 8.8 consiglio 8.92 9.28 questo! 9.44 10 Hai 10.027 10.08 già 10.16 10.32 tutto 10.4 10.56 in 10.64 10.72 casa. 10.827 11.3',P=[('E', 0, 2.72, 0.03), ('E', 2.92, 4.42, 0.06), ('T', 0, 0.92, 0.12), ('E', 4.62, 8.95, 0.42), ('T', 1.25, 4.4, 0.1), ('E', 9.43, 11.2, 0.55), ('T', 4.88, 9.76, 0.14), ('T', 9.88, 11.18, 0.45), ('E', 11.5, 13.4, 0.42)])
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
