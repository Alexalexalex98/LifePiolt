# uso: python3 kit/voci12.py aNN : Enea gancio + app, Theia, Enea finale -> words.js, voce.wav, dur.txt
import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
E=rd(D+'/enea.mp3');T=rd(D+'/theia.mp3');lv=lambda x:np.sqrt(np.mean(x[np.abs(x)>.02]**2));T=T*lv(E)/lv(T)
EW,TW=[json.load(open(f'{D}/{v}.json')) for v in 'ET'];ia=next(i for i,w in enumerate(EW) if w[0]=='LifePilot');ib=next(i for i,w in enumerate(EW) if w[0].startswith(('Scriv','Tagg','Allora')))
O=np.zeros(SR*60);W=[];cur=0;fine=lambda x,L,i,j:min(L[j][1]-.02 if j<len(L) else len(x)/SR,L[j-1][2]+.12)
for Y,LW,i,j,g in((E,EW,0,ia,.02),(E,EW,ia,ib,.1),(T,TW,0,len(TW),.12),(E,EW,ib,len(EW),.14)):
    a=max(0,LW[i][1]-.04);b=fine(Y,LW,i,j);x=Y[int(a*SR):int(b*SR)].copy();f=int(.012*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    p=cur+g;k=int(p*SR);O[k:k+len(x)]+=x;cur=p+len(x)/SR;W+=[dict(t=w,s=round(p+s-a,3),e=round(p+e-a,3)) for w,s,e in LW[i:j]]
assert len(W)==len(EW)+len(TW)
dur=round(W[-1]['e']+2.3,1)
e=np.convolve(np.abs(O),np.ones(882)/882,'same')+1e-4;O=np.tanh(O*np.minimum(3,(.16/np.maximum(e,.02))**.45)*1.25)
w=wave.open(D+'/voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
open(D+'/words.js','w').write('const W='+json.dumps(W,ensure_ascii=False)+',FINE=99');open(D+'/dur.txt','w').write(str(dur));print(D,dur,' '.join(f"{i}:{w['t']}@{w['s']:.2f}" for i,w in enumerate(W)))
