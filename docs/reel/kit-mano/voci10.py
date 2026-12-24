# uso: python3 kit/voci3.py r6|r7|r8 : monta le due voci e scrive words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
X=dict(E="Si .16 .24 è .32 .36 rotta .4 .64 la .68 .72 lavatrice. .8 1.5 E 1.84 1.92 la 2 2.08 garanzia, 2.16 2.8 dov'è? 2.84 3.15 LifePilot 3.6 4.4 è 4.48 4.56 l'app 4.64 4.88 che 4.92 4.96 le 5.04 5.12 tiene 5.16 5.44 tutte 5.52 5.76 in 5.8 5.84 un 5.92 6 posto. 6.2 6.46 E 6.789 6.8 un 6.84 6.88 mese 6.96 7.2 prima 7.24 7.36 che 7.44 7.52 scada, 7.6 7.95 ti 8.12 8.16 avvisa. 8.24 8.65 Tu 9.16 9.2 sai 9.36 9.52 dove 9.6 9.76 sono 9.84 10 le 10.08 10.16 tue 10.213 10.32 garanzie? 10.36 10.92",T='Fai .08 .24 una .32 .4 foto .52 .64 allo .72 .8 scontrino: .84 1.45 leggo 1.76 2 prodotto, 2.08 2.41 data 2.8 3.04 e 3.08 3.12 scadenza, 3.2 3.8 e 3.96 4 salvo 4.08 4.32 tutto 4.4 4.64 io! 4.72 4.96',P=[('E',.12,3.3,.02),('E',3.52,6.62,.1),('T',.04,5.1,.12),('E',6.735,8.8,.12),('E',9.02,11.05,.16)])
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
