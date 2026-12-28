# nella prova del sito restano italiano e inglese: le altre lingue raddoppiano il peso da scaricare
import glob,re,sys
import os
f=max(glob.glob(sys.argv[1]+'/_expo/static/js/web/*.js'),key=os.path.getsize); t=open(f).read(); n0=len(t)
p=[m.start() for m in re.finditer(r'__d\(',t)]+[len(t)]; out=[t[:p[0]]]; k=0
for a,b in zip(p,p[1:]):
  x=t[a:b]; m=re.match(r'__d\(function\([a-z,]+\)\{[a-z]\.exports=\{"',x)
  if m and len(x)>60000 and x.count(' the ')<min(1000,len(x)/800):
    e=re.search(r'\}\},(\d+),\[\]\);?\s*$',x)
    if e: x=x[:m.end()-1]+x[e.start():]; k+=1; print(repr(t[a+40:a+120]))
  out.append(x)
t=''.join(out); open(f,'w').write(t); print(k,n0,len(t))
