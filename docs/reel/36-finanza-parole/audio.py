import sys,json;sys.path.insert(0,'/home/user/lifepiolt/docs/reel/kit-mano')
import synth as s,numpy as np,wave
s.init(42)
ch=[(57,60,64,69),(53,57,60,65),(48,55,60,64),(55,59,62,67)]
s.music(3.5,37.6,104,ch,[(3.4,9.1)])
s.music(37.75,41,104,ch,[(37,42)])
# gancio: goccia che scende
for i in range(22):s.add(s.S,s.pop(900-28*i),.7+i*.1,.10+.004*i,(-1)**i*.3)
s.add(s.S,s.boom(),2.95,.7)
for t,k,v in json.load(open('suoni.json')):
  x={'via':lambda:s.whoosh(.5),'tocco':lambda:s.pop(620),'colpo':lambda:s.pop(210)+0,'tic':lambda:s.pop(1100),'nota':lambda:s.bell(880)}[k]()
  s.add(s.S,x,t,{'via':.34,'tocco':.5,'colpo':.6,'tic':.18,'nota':.16}[k]*v)
m=s.L*.8+s.S*.8;m=np.tanh(m*1.1);f=np.minimum(1,(42-np.arange(s.N)/s.SR)/.7);m*=f[:,None];m*=.8/np.abs(m).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(s.SR);w.writeframes((m*32767).astype('<i2').tobytes())
