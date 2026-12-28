import sys,json;sys.dont_write_bytecode=True;sys.path.insert(0,'/home/user/lifepiolt/docs/reel/kit-mano')
import synth as s,numpy as np,wave,subprocess
D=44.4;s.init(D);q=json.load(open('voce/tempi.json'));st=q['st']
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voce/enea.mp3','-f','f32le','-ac','1','-ar','44100','-'],capture_output=True).stdout,np.float32).astype(float)
v=np.zeros(s.N)
env=np.convolve(np.abs(x),np.ones(441)/441,'same');tag=[0]
for i in range(8):
  l=int((q['seg'][i][1]-.45)*44100);h=int((q['seg'][i+1][0]+.08)*44100);z=env[l:h]<.006;best=(0,0);k=0
  for j,o in enumerate(np.append(z,False)):
    if o:k+=1
    else:
      if k>best[0]:best=(k,j-k//2)
      k=0
  assert best[0]>1500,(i,best);tag.append((l+best[1])/44100)
tag.append(len(x)/44100)
for i,((a,b),p) in enumerate(zip(q['seg'],q['p'])):
  a0,b0=tag[i],tag[i+1];y=x[int(a0*44100):int(b0*44100)].copy();f=300;y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f);k=int((p-(a-a0))*44100);k=max(0,k);v[k:k+len(y)]+=y
print([round(z,2) for z in tag])
w=wave.open('voce/voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(44100);w.writeframes((v/np.abs(v).max()*.9*32767).astype('<i2').tobytes());w.close()
ch=[(57,60,64,69),(53,57,60,65),(48,55,60,64),(55,59,62,67)]
s.music(st[1],st[8]-.05,104,ch,[(st[1]-.1,st[2]-.1)]);s.music(st[8],D-1,104,ch,[(st[8]-1,D)])
for i in range(20):s.add(s.S,s.pop(900-28*i),.4+i*.09,.10+.004*i,(-1)**i*.3)
s.add(s.S,s.boom(),2.35,.6)
for t,k,g in json.load(open('suoni.json')):
  y={'via':lambda:s.whoosh(.5),'tocco':lambda:s.pop(620),'colpo':lambda:s.pop(210),'tic':lambda:s.pop(1100),'nota':lambda:s.bell(880)}[k]()
  s.add(s.S,y,t,{'via':.34,'tocco':.5,'colpo':.6,'tic':.18,'nota':.16}[k]*g)
s.finish('voce/voce.wav','a.wav')
