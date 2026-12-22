import json,subprocess,numpy as np,wave,sys
SR=44100;D=sys.argv[1]
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=75,equalizer=f=3200:t=q:w=1:g=2.5,equalizer=f=9000:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
Q=["Ti hanno pagato tutte le ore?","Sicuro?","Fammi vedere!","Qui ci sono 176 ore.","Però, tu ne hai fatte 182!","Sei ore che mancano.","Centocinque euro lordi!","Una foto alla busta,","e l'app la confronta con le tue ore.","Nessun dramma:","ora sai cosa chiedere.","E le tue, ci sono tutte?","Link in bio."]
G=[.06,.36,.95,.3,.35,.45,.3,.4,.12,.5,.12,.5,.45]
LEN={'176':17,'182!':17};O=np.zeros(SR*40);W=[];t=0
for i,(q,g) in enumerate(zip(Q,G)):
    x=rd(f'{D}/{i:02d}.wav');x*=.13/np.sqrt(np.mean(x[np.abs(x)>.02]**2));t+=g;n=int(t*SR);O[n:n+len(x)]+=x;d=len(x)/SR-.03
    ws=q.split();l=[LEN.get(w,len(w.strip('.,!?:'))+1.2) for w in ws];T=sum(l);c=0
    for w,k in zip(ws,l):W.append(dict(t=w,s=round(t+.01+d*c/T,3),e=round(t+.01+d*(c+k)/T-.02,3)));c+=k
    t+=d
assert len(W)==54
dur=round(t+1.9,1);O=np.tanh(O*1.1);w=wave.open('voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
open('words.js','w').write('const W='+json.dumps(W,ensure_ascii=False));open('dur.txt','w').write(str(dur));print(dur,[(i,W[i]['t'],W[i]['s']) for i in(6,7,9,12,14,18,20,24,27,34,39,41,45,51)])
