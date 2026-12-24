# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E='Hai 0 .16 appena .28 .48 fatto .56 .8 la .84 .88 spesa. .96 1.56 Sai 1.76 2 già 2.08 2.24 cosa 2.36 2.48 cucinare? 2.52 3.3 Fai 3.560 3.720 una 3.800 3.880 foto 3.960 4.120 allo 4.200 4.280 scontrino. 4.320 5.040 Il 5.240 5.320 petto 5.400 5.560 di 5.640 5.720 pollo, 5.800 6.280 le 6.320 6.360 uova, 6.440 6.920 i 6.960 7.000 pomodori: 7.080 7.960 tutto 8.040 8.200 in 8.280 8.360 frigo, 8.400 8.920 con 9.000 9.080 un 9.120 9.160 tocco! 9.240 9.840 E 10.040 10.120 stasera, 10.200 10.920 cosa 11.000 11.160 mangio? 11.240 11.720 E 12.120 12.200 tu, 12.280 12.680 cosa 12.800 12.920 cucini 12.960 13.320 stasera? 13.400 14.000',T='Lo 0 .12 leggo .16 .4 io! .48 .8 Con 1.28 1.44 quello 1.48 1.68 che 1.72 1.76 avevi 1.84 2.08 già, 2.16 2.56 puoi 2.6 2.72 cucinare 2.76 3.2 subito 3.36 3.68 questi 3.8 4 piatti. 4.08 4.88 Vuoi 4.92 5.04 mettere 5.12 5.36 su 5.44 5.52 muscoli, 5.6 6.24 e 6.28 6.32 oggi 6.4 6.64 ti 6.68 6.72 mancano 6.8 7.12 proteine? 7.2 8 Allora, 8.08 8.64 ti 8.72 8.8 consiglio 8.92 9.28 questo! 9.44 10 Hai 10.027 10.08 già 10.16 10.32 tutto 10.4 10.56 in 10.64 10.72 casa. 10.827 11.3',P=[('E', 0, 3.28, 0.03), ('E', 3.52, 5.02, 0.06), ('T', 0, 0.92, 0.12), ('E', 5.22, 9.549999999999999, 0.42), ('T', 1.25, 4.4, 0.1), ('E', 10.03, 11.799999999999999, 0.55), ('T', 4.88, 9.76, 0.14), ('T', 9.88, 11.18, 0.45), ('E', 12.1, 14.0, 0.42)])
def pw(s):a=s.split();return [(a[i],float(a[i+1]),float(a[i+2])) for i in range(0,len(a),3)]
E0=rd(D+'/enea_vecchia.mp3');G_=rd(D+'/gancio.mp3');lv=lambda x:np.sqrt(np.mean(x[np.abs(x)>.02]**2));G_=G_*lv(E0)/lv(G_);c_=int(3.45*SR);G_=np.pad(G_,(0,c_))[:c_];E=np.concatenate([G_,E0[int(2.85*SR):]]);T=rd(D+'/theia.mp3');lv=lambda x:np.sqrt(np.mean(x[np.abs(x)>.02]**2));T=T*lv(E)/lv(T);EW,TW=pw(X['E']),pw(X['T'])
O=np.zeros(SR*40);W=[];cur=0
for v,a,b,g in X['P']:
    Y,LW=(E,EW) if v=='E' else (T,TW);x=Y[int(a*SR):int(b*SR)].copy();f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    p=cur+g;i=int(p*SR);O[i:i+len(x)]+=x;cur=p+len(x)/SR;W+=[dict(t=w,s=round(p+s-a,3),e=round(p+e-a,3)) for w,s,e in LW if a-.01<=s<b]
assert len(W)==len(EW)+len(TW)
Z=round(W[-1]['e']+.75,2);dur=round(Z+1.9,1)
e=np.convolve(np.abs(O),np.ones(882)/882,'same')+1e-4;O=np.tanh(O*np.minimum(3,(.16/np.maximum(e,.02))**.45)*1.25)
w=wave.open(D+'/voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
open(D+'/words.js','w').write('const W='+json.dumps(W,ensure_ascii=False)+f',FINE={Z}');open(D+'/dur.txt','w').write(str(dur));print(D,dur,[(i,w['t'],w['s']) for i,w in enumerate(W)])
