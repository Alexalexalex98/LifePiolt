import numpy as np,soundfile as sf,json
from kokoro_onnx import Kokoro
K=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
L=[('n','Ti hanno pagato tutte le ore?',1.08),('n','Sicuro?',.95),('s','Fammi vedere!',1.05),('s','Qui ci sono centosettantasei ore.',1.1),('s','Però, tu ne hai fatte centottantadue!',1.1),('n','Sei ore che mancano.',1.0),('n','Centocinque euro lordi!',1.0),('n','Una foto alla busta,',1.08),('n',"e l'app la confronta con le tue ore.",1.08),('s','Nessun dramma:',1.05),('s','ora sai cosa chiedere.',1.05),('n','E le tue, ci sono tutte?',1.05),('n','Link in bio.',1.0)]
for i,(v,t,sp) in enumerate(L):
    a,sr=K.create(t,voice={'n':'im_nicola','s':'if_sara'}[v],speed=sp,lang='it')
    on=np.where(np.abs(a)>.015)[0];a=a[max(0,on[0]-300):on[-1]+900];sf.write(f'{i:02d}.wav',a,sr);print(i,t,round(len(a)/sr,2))
json.dump(L,open('l.json','w'))
