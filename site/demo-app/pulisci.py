import sys,glob
for f in glob.glob('demo-web2/**/*',recursive=True):
  if f.endswith(('.js','.html')):
    t=open(f).read()
    for w in ('workers.dev','supabase.co',*sys.argv[1:],'sb_publishable','eyJhbGciOi'):
      if w in t: print(w,f.split('/')[-1],t[max(0,t.index(w)-60):t.index(w)+40].replace('\n',' '))
p='demo-web2/index.html';t=open(p).read()
if 'lp-pulito' not in t:
  t=t.replace('<head>','<head><script id="lp-pulito">try{Object.keys(localStorage).filter(k=>/^lp/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}</script><meta name="robots" content="noindex">',1).replace('<html lang="en">','<html lang="it">')
open(p,'w').write(t)
# le cartelle «node_modules» non vengono pubblicate: si rinomina quella dei caratteri
import glob,os
if os.path.isdir('demo-web2/assets/node_modules'):
  os.rename('demo-web2/assets/node_modules','demo-web2/assets/moduli')
for f in glob.glob('demo-web2/_expo/**/*.js',recursive=True)+['demo-web2/index.html']:
  t=open(f).read(); n=t.replace('/lifepilot-app/assets/node_modules/','/lifepilot-app/assets/moduli/').replace('/assets/node_modules/','/assets/moduli/')
  if n!=t: open(f,'w').write(n); print('caratteri',f[-40:],t.count('assets/node_modules/'))
