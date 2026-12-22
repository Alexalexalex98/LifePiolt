import json,subprocess,numpy as np,wave,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));SR=44100
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
E=rd('enea.mp3');T=rd('theia.mp3');EW=[tuple(x) for x in json.load(open('enea_w.json'))]
TW=[("Fammi",0,.24),("vedere!",.32,.8),("Qui",1.2,1.36),("ci",1.44,1.52),("sono",1.64,1.76),("176",1.92,2.96),("ore.",3.04,3.3),("Però,",3.8,4.1),("tu",4.32,4.4),("ne",4.44,4.48),("hai",4.52,4.56),("fatte",4.64,4.96),("182!",5.08,6.08),("Nessun",6.56,6.88),("dramma:",6.96,7.45),("ora",7.75,7.92),("sai",8.08,8.24),("cosa",8.36,8.48),("chiedere.",8.6,9.0)]
json.dump(TW,open('theia_w.json','w'),ensure_ascii=False)
lv=lambda x:np.sqrt(np.mean(x[np.abs(x)>.02]**2));T=T*lv(E)/lv(T)
# voce, taglio da, a, pausa prima
P=[('E',0,1.70,.03),('E',1.76,2.6,.2),('T',0,1.0,.85),('T',1.17,3.55,.25),('T',3.66,6.3,.2),('E',2.66,4.13,.2),('E',4.24,6.15,.12),('E',6.24,9.55,.25),('T',6.45,9.12,.4),('E',9.63,11.45,.35),('E',11.52,12.48,.35)]
O=np.zeros(SR*40);W=[];cur=0
for v,a,b,g in P:
    X,LW=(E,EW) if v=='E' else (T,TW);x=X[int(a*SR):int(b*SR)].copy();f=int(.015*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    p=cur+g;i=int(p*SR);O[i:i+len(x)]+=x;cur=p+len(x)/SR
    W+=[dict(t=w,s=round(p+s-a,3),e=round(p+min(e,b)-a,3)) for w,s,e in LW if a-.01<=s<b]
assert len(W)==54,len(W)
assert W[12]['t']=='176' and W[19]['t']=='182!' and W[27]['t']=='Una' and W[39]['t']=='Nessun' and W[51]['t']=='Link'
dur=round(W[-1]['e']+1.8,1)
E0=np.convolve(np.abs(O),np.ones(882)/882,"same")+1e-4;gg=np.minimum(3,(.16/np.maximum(E0,.02))**.45);O=np.tanh(O*gg*1.25)
w=wave.open('voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
open('words.js','w').write('const W='+json.dumps(W,ensure_ascii=False));open('dur.txt','w').write(str(dur));print(dur,[(i,W[i]['t'],W[i]['s']) for i in(6,7,9,12,14,19,20,24,27,34,39,41,45,51)])
