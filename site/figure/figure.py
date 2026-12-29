"""Le figure di stelle di Chi siamo. Scrive site/life/foto/figure.bin: per ogni figura 16000 stelle da 6 byte
(x e y a 16 bit tra -1.5 e 1.5, z a 8 bit tra -1.2 e 1.2, un byte con quanto brilla e di che colore è).
Uso: python3 figure.py jost.ttf  (servono numpy, scipy e Pillow; jost.ttf si ottiene da site/life/lib/jost.woff2 con fonttools)"""
import numpy as np, sys, pathlib
from scipy.ndimage import distance_transform_edt
rng=np.random.default_rng(7); N=16000; P=440; X0,Y0=-1.25,-1.15; NX,NY=int(2.5*P),int(2.3*P)
gx,gy=np.meshgrid(X0+(np.arange(NX)+.5)/P, Y0+(np.arange(NY)+.5)/P)
def osso(a,b,r0,r1):
    a,b=np.array(a,float),np.array(b,float); d=b-a; k=np.clip(((gx-a[0])*d[0]+(gy-a[1])*d[1])/(d@d+1e-9),0,1)
    return np.hypot(gx-a[0]-d[0]*k,gy-a[1]-d[1]*k)-(r0+(r1-r0)*k)
def ell(c,rx,ry,ang=0):
    x,y=gx-c[0],gy-c[1]; co,s=np.cos(ang),np.sin(ang); x,y=x*co+y*s,-x*s+y*co; q=np.hypot(x/rx,y/ry); return (q-1)*min(rx,ry)
def unisci(ds,k):
    d=ds[0]
    for e in ds[1:]:
        h=np.clip(.5+.5*(e-d)/k,0,1); d=e+(d-e)*h-k*h*(1-h)
    return d
def curva(p,n=1500,chiusa=False):
    p=np.array(p,float); m=len(p); q=np.vstack([p[-1],p,p[0],p[1]]) if chiusa else np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); s=m if chiusa else m-1
    t=np.linspace(0,s,n,endpoint=False); i=t.astype(int); f=(t-i)[:,None]; a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f**2+(3*b-a-3*c+d)*f**3)
def poligono(p):
    from PIL import Image,ImageDraw
    im=Image.new('L',(NX,NY)); ImageDraw.Draw(im).polygon([((x-X0)*P,(y-Y0)*P) for x,y in p],fill=1); m=np.array(im)>0
    return (distance_transform_edt(~m)-distance_transform_edt(m))/P
def luce(b,c): return np.minimum(9,np.maximum(0,np.round(b)))+np.clip(c,0,.95)
def stelle(n,b=(.9,2.6),raro=.004,c=(.3,.6)): 
    v=rng.uniform(*b,n); v[rng.random(n)<raro]=7; return luce(v,rng.uniform(*c,n))
def corpo(d,n,bordo=.5,prof=1,b=(.9,2.6),c=(.35,.6),raro=.0006,sfuma=None):
    """punti in un corpo: metà sul contorno, il resto dentro"""
    dentro=d<0; pes=np.where(dentro,1.,0.); w=.011; fil=np.where((d<0)&(d>-w),1.,0.)
    if sfuma is not None: pes=pes*sfuma; fil=fil*sfuma
    out=[]
    for m,k in((pes,n-int(n*bordo)),(fil,int(n*bordo))):
        i=rng.choice(d.size,k,p=(m/m.sum()).ravel()); out.append(i)
    i=np.concatenate(out); dd=-d.ravel()[i]; z=np.sqrt(np.clip(dd,0,.12)*.16)*rng.choice([-1,1],len(i))*prof
    return np.c_[gx.ravel()[i]+rng.uniform(-.5,.5,n)/P,gy.ravel()[i]+rng.uniform(-.5,.5,n)/P,z,stelle(n,b,raro,c)]
def filo(p,n,s=.004,b=(1.4,3.4),c=(.35,.6),raro=.006,z=0):
    p=np.asarray(p); l=np.r_[0,np.cumsum(np.hypot(*np.diff(p[:,:2],axis=0).T))]; u=rng.uniform(0,l[-1],n); f=lambda j:np.interp(u,l,p[:,j])
    return np.c_[f(0)+rng.normal(0,s,n),f(1)+rng.normal(0,s,n),(f(2) if p.shape[1]>2 else 0)+rng.normal(0,s+.001,n)+z,stelle(n,b,raro,c)]
def faro(x,y,n=130,r=.12,c=.5,g=9):
    d=rng.random(n)**2*r;a=rng.uniform(0,6.283,n); return np.r_[[[x,y,.05,luce(np.array(g),np.array(c))]],np.c_[x+np.cos(a)*d,y+np.sin(a)*d,np.full(n,.05),luce(rng.uniform(0,2.4,n),rng.uniform(c-.15,c+.1,n))]]
def arco(n): x=rng.normal(0,.5,n); return np.where(np.abs(x)>1.1,rng.uniform(-.8,.8,n),x)
def cuore(x,y,r=.05,n=90):
    d=np.abs(rng.normal(0,r*.42,n));a=rng.uniform(0,6.283,n); return np.r_[[[x,y,.05,9.02]],np.c_[x+np.cos(a)*d,y+np.sin(a)*d,np.full(n,.05),luce(rng.uniform(2,4.6,n),np.zeros(n))]]
def terra(n,y=-.94,r=1.05,k=.13):
    a=rng.uniform(0,6.283,n);d=np.sqrt(rng.random(n))*r; return np.c_[np.cos(a)*d,y-d*d*k+rng.normal(0,.008,n),np.sin(a)*d*.8,stelle(n,(.8,2.8),.003,(.1,.7))]
TUTTE=[]
def impacca(a):
    o=np.zeros(N,dtype=[('p','<i2',2),('z','i1'),('l','u1')]); o['p']=np.round(np.clip(a[:,:2],-1.5,1.5)/1.5*32767); o['z']=np.round(np.clip(a[:,2],-1.2,1.2)/1.2*127); b=np.floor(a[:,3]); o['l']=b*16+np.round((a[:,3]-b)/.95*15); return o.tobytes()
def chiudi(nome,parti,pieno):
    a=np.vstack(parti); assert len(a)<=N,(nome,len(a)); resto=N-len(a); a=np.vstack([a,pieno(resto)]).astype('<f4'); assert np.isfinite(a).all(); a=a[rng.permutation(N)]; a=np.vstack([a[a[:,3]>=6.99],a[a[:,3]<6.99]]); TUTTE.append(impacca(a)); print(nome,len(a),a[:,:2].min(0).round(2),a[:,:2].max(0).round(2))
# ------- una persona di lato: articolazioni in unità di altezza (0 piedi, 1 testa)
def lato(o,h,g=1,testa=.0,busto=0,brac=((.03,-.02),(.0,-.02)),gambe=((.0,.0),(.0,.0)),mani=None,piedi=None):
    """o: punto dei piedi, h altezza, g verso, testa: inclinazione (in su positiva)"""
    t=lambda x,y:(o[0]+x*h*g,o[1]+y*h); B=lambda y:busto*(y-.5)
    an=(B(.5),.50); sp=(B(.8)-.005,.805); col=(B(.86)+.008,.865); r=h
    ds=[osso(t(*an),t(B(.64)+.0,.64),.058*r,.050*r),osso(t(B(.64),.64),t(B(.76)+.006,.765),.050*r,.064*r),osso(t(sp[0]-.004,sp[1]),t(col[0]+.006,col[1]+.02),.037*r,.032*r)]
    # testa di profilo
    c=(col[0]+.018-.012*testa,.93); co,s=np.cos(testa),np.sin(testa); R=lambda x,y:t(c[0]+x*co-y*s,c[1]+x*s+y*co)
    ds+=[ell(R(-.006,.008),.058*r,.062*r),osso(R(.018,-.028),R(.03,-.045),.03*r,.016*r),osso(R(.048,-.002),R(.060,-.010),.010*r,.005*r)]
    piedi=piedi or [t(-.03,0),t(.055,0)]; fine=[]
    for i,p in enumerate(piedi):
        p=np.array(p); a0=np.array(t(*an)); d=p-a0; L=np.hypot(*d); m=.49*h; tot=m; pieg=np.sqrt(max(0,(tot/2+.004*h)**2*1.0-(L/2)**2)) if L/2<tot/2+.004*h else 0
        q=np.array([-d[1],d[0]])/(L+1e-9)*g; gin=a0+d*.5+q*pieg; cav=p+np.array([-.0,.035*h])
        fine+=[unisci([osso(a0,gin,.052*r,.034*r),osso(gin,cav,.034*r,.019*r),osso(cav,p+np.array([.045*h*g,.012*h]),.02*r,.012*r)],.012*r)]
    mani=mani or [t(B(.8)+.05,.44),t(B(.8)-.045,.44)]
    for p in mani:
        p=np.array(p);a0=np.array(t(sp[0],sp[1]-.012)); d=p-a0;L=np.hypot(*d);tot=.36*h;pieg=np.sqrt(max(0,(tot/2)**2-(L/2)**2)); q=np.array([d[1],-d[0]])/(L+1e-9)*g; q=-q if q[1]>0 else q; gom=a0+d*.5+q*pieg
        fine+=[unisci([osso(a0,gom,.028*r,.021*r),osso(gom,p,.021*r,.013*r),osso(p,p+(p-gom)/(np.hypot(*(p-gom))+1e-9)*.02*h,.015*r,.009*r)],.008*r)]
    return unisci([unisci(ds,.02*r)]+fine,.012*r), t(sp[0]+.02,.735)
def dietro(o,h,mani,capelli=0,veste=0,testa=0,largo=1):
    t=lambda x,y:(o[0]+x*h,o[1]+y*h); r=h
    ds=[osso(t(-.075*largo,.8),t(.075*largo,.8),.032*r,.032*r),osso(t(0,.76),t(0,.62),.09*r*largo,.068*r),osso(t(0,.62),t(0,.51),.068*r,.082*r),osso(t(0,.82),t(0,.88),.03*r,.027*r)]
    T=[ell(t(testa*.02,.935),.052*r,.066*r)]
    if capelli: T.append(osso(t(testa*.02,.93),t(0,.80),.056*r,.05*r))
    L=[unisci([osso(t(s*.04,.5),t(s*.052,.26),.055*r,.037*r),osso(t(s*.052,.26),t(s*.058,.03),.037*r,.021*r),osso(t(s*.058,.03),t(s*.075,.008),.02*r,.015*r)],.012*r) for s in(-1,1)]
    if veste: L.append(poligono([t(-.07,.62),t(.07,.62),t(.125,.26),t(-.125,.26)]))
    for s,p in zip((-1,1),mani):
        p=np.array(p);a0=np.array(t(s*.1*largo,.795));d=p-a0;LL=np.hypot(*d);tot=.36*h;pieg=np.sqrt(max(0,(tot/2)**2-(LL/2)**2));q=np.array([-d[1],d[0]])/(LL+1e-9); q=q*np.sign(q[0]*s+1e-9); gom=a0+d*.5+q*pieg
        L.append(unisci([osso(a0,gom,.029*r,.022*r),osso(gom,p,.022*r,.015*r)],.008*r))
    return unisci([unisci(ds,.02*r),unisci(T,.02*r)]+L,.012*r), t(0,.73)
def persona():
    d,c=lato((-.12,-.92),1.62,1,testa=.5,busto=-.03,mani=[(.035,-.225),(-.265,-.20)],piedi=[(-.225,-.92),(-.035,-.92)])
    chiudi('persona',[corpo(d,8600,.5),cuore(*c,.09,150),faro(.62,.86,190,.17,.5)],lambda n:(lambda x:np.c_[x,-.925-.10*x*x-np.abs(rng.normal(0,1,n))**2*.022,0*x,stelle(n,(.6,2.2),.0015,(.1,.5))])(arco(n)))
VOLTO=[(-.05,1.),(.3,.93),(.52,.74),(.62,.5),(.655,.3),(.61,.17),(.70,.0),(.845,-.2),(.80,-.275),(.665,-.30),(.70,-.40),(.725,-.455),(.655,-.50),(.705,-.56),(.68,-.635),(.60,-.68),(.63,-.80),(.55,-.93),(.36,-.95),(.10,-.80),(.02,-.95),(.02,-1.3),(.18,-1.6),(.55,-1.85),(.72,-2.3),(.78,-3.0),(-1.55,-3.0),(-1.5,-2.4),(-1.25,-1.9),(-.75,-1.6),(-.62,-1.3),(-.62,-.9),(-.78,-.5),(-.9,.0),(-.84,.45),(-.6,.8),(-.32,.96)]
def busto(o,s,ang):
    p=curva(VOLTO,1400,True); w=np.clip((p[:,1]+1.5)/.8,0,1);w=w*w*(3-2*w); a=ang*w; c=np.array([-.2,-1.25]); q=p-c; p=c+np.c_[q[:,0]*np.cos(a)-q[:,1]*np.sin(a),q[:,0]*np.sin(a)+q[:,1]*np.cos(a)]
    return poligono(p*s+np.array(o)), p*s+np.array(o)
def groviglio(sciolto):
    s=.30; o=(-.30,-.40); ang=.30 if sciolto else -.26; d,p=busto(o,s,ang); sf=np.clip((gy+1.14)/.30,0,1); capo=p[0]
    t=np.linspace(0,1,2600)
    if not sciolto:
        k=[capo+np.array([0,.02]),capo+np.array([-.02,.13])]; r=np.random.default_rng(23); C=np.array([capo[0]+.05,.46]); a=0
        for i in range(30): a+=r.uniform(1.7,3.0); q=r.uniform(.45,1)*np.array([.52,.40]); k.append(C+q*np.array([np.cos(a),np.sin(a)]))
        k+=[C+[.42,-.30],C+[.62,-.24],C+[.80,-.10],C+[1.02,-.12],C+[1.22,-.08]]
        L=curva(k,5000); L=np.c_[L,.22*np.sin(np.linspace(0,60,len(L)))]
        parti=[corpo(d,5400,.55,sfuma=sf),filo(L,9300,.0034,(1.2,3.6),(.3,.62)),cuore(-.40,-1.0,.07,90)]
    else:
        x=np.linspace(-1.12,1.22,1500); onda=lambda a,f,q:np.c_[x,.36+a*np.sin(x*f+q)*(.6+.4*np.cos(x*1.1)),0*x]; env=lambda p:p[rng.random(len(p))<np.clip((1.28-np.abs(p[:,0]-.05))/.42,0,1)]
        parti=[corpo(d,7000,.55,sfuma=sf),env(filo(onda(.10,3.1,.4),5200,.0042,(1.8,4.2),(.3,.55),.010)),cuore(-.40,-1.0,.09,120)]
        for a,q,b in((.085,.25,900),(.115,.58,900),(.065,.05,500),(.135,.8,500)): parti.append(env(filo(onda(a,3.1,q),b,.003,(.7,2.),(.35,.6),0)))
        parti.append(faro(.62,.78,150,.15,.5))
    chiudi('sciolto' if sciolto else 'groviglio',parti,lambda n:np.c_[rng.normal(.1,.6,n).clip(-1.2,1.2),rng.normal(.3,.45,n).clip(-1.1,1.1),rng.normal(0,.3,n),stelle(n,(.3,1.4),0)])
def albero():
    r=np.random.default_rng(5); base=(.18,-.80); C=np.array([.18,.33]); 
    a=r.uniform(0,6.283,900);q=np.sqrt(r.random(900)); at=np.c_[C[0]+np.cos(a)*q*.92,C[1]+np.sin(a)*q*.62]; at=at[at[:,1]>-.22+.25*np.abs(at[:,0]-C[0])]
    nodi=[np.array([base[0]+.02*np.sin(i*.5),base[1]+.035*i]) for i in range(15)]; pad=[-1]+list(range(14)); st=.035; viv=np.ones(len(at),bool)
    for _ in range(90):
        Q=np.array(nodi); D=np.hypot(at[:,None,0]-Q[None,:,0],at[:,None,1]-Q[None,:,1]); viv&=D.min(1)>.055
        if not viv.any():break
        chi=D.argmin(1); nuovo=False
        for j in np.unique(chi[viv]):
            v=at[viv&(chi==j)]-Q[j]; v=(v/np.hypot(*v.T)[:,None]).sum(0)+r.normal(0,.12,2); v/=np.hypot(*v)+1e-9; z=Q[j]+v*st
            if np.hypot(*(Q-z).T).min()>st*.5: nodi.append(z);pad.append(j);nuovo=True
        if not nuovo:break
    Q=np.array(nodi);n=len(Q);peso=np.zeros(n);figli=np.bincount([p for p in pad if p>=0],minlength=n)
    for i in range(n-1,-1,-1):
        peso[i]=max(peso[i],1) if figli[i]==0 else peso[i]
        if pad[i]>=0: peso[pad[i]]+=peso[i]
    sp=.0028*peso**.52; e=[(i,pad[i]) for i in range(1,n)]; ln=np.array([np.hypot(*(Q[i]-Q[j]))*(sp[i]+.004) for i,j in e]); m=6600; ch=rng.choice(len(e),m,p=ln/ln.sum()); k=rng.random(m); E=np.array(e)[ch]; A,B=Q[E[:,0]],Q[E[:,1]]; dv=B-A; dv/=np.hypot(*dv.T)[:,None]; w=sp[E[:,0]]; o=rng.uniform(-1,1,m); o=np.sign(o)*np.abs(o)**.6*w; rami=np.c_[A+(B-A)*k[:,None]+np.c_[-dv[:,1],dv[:,0]]*o[:,None]+rng.normal(0,.0015,(m,2)),rng.normal(0,.04,m)+np.sin(A[:,0]*7)*.12,stelle(m,(1.,3.),.002,(.12,.4))]
    punte=Q[figli==0]; m=4300; c=rng.integers(0,len(punte),m); foglie=np.c_[punte[c]+rng.normal(0,.025,(m,2)),rng.normal(0,.12,m)+np.sin(punte[c][:,0]*7)*.12,stelle(m,(1.1,3.2),.005,(.4,.8))]
    # i frutti: prodotti e servizi, uniti tra loro da fili di luce
    fr=[]; 
    for ang in np.linspace(.12,np.pi-.12,7): kk=(.78,.52,.74,.5,.76,.55,.76)[len(fr)]; T=C+np.array([np.cos(ang)*kk,np.sin(ang)*kk*.68-.04]); fr.append(punte[np.hypot(*(punte-T).T).argmin()])
    fr.append(punte[np.hypot(*(punte-(C+[.0,.05])).T).argmin()]); fr.append(np.array([-.27,-.235])); parti=[rami,foglie]; 
    for f in fr: parti.append(faro(*f,70,.055,.15,8))
    for i in range(6):
        a,b=fr[i],fr[i+1]; mm=(a+b)/2+(mm0:=((a+b)/2-C))/np.hypot(*mm0)*.03; parti.append(filo(curva([a,mm,b],200),150,.003,(1.,2.4),(.12,.35),0,.1))
    for s,l in((-1,.30),(1,.26),(-1,.16),(1,.12)): parti.append(filo(curva([(base[0],base[1]+.03),(base[0]+s*l*.45,base[1]-.05-.02*(l<.2)),(base[0]+s*l,base[1]-.10-.05*(l<.2))],200),170,.006,(1,2.8),(.12,.4)))
    d,c0=lato((-.46,-.86),.52,1,testa=.5,busto=-.03,mani=[(-.29,-.29),(-.54,-.61)],piedi=[(-.505,-.86),(-.42,-.86)]); parti+=[corpo(d,1900,.5),cuore(*c0,.03,40),(lambda x:np.c_[x,-.86-.09*(x-.0)**2-rng.normal(0,1,900)**2*.012,0*x,stelle(900,(1,2.8),.002,(.1,.5))])(arco(900))]
    chiudi('albero',parti,lambda n:terra(n,-.84,1.1,.16))
def salita():
    h=.60; ST=[(-.98,-.93),(-.45,-.66),(.08,-.39),(.61,-.12)]; W=.53; px=[x+.21 for x,_ in ST]; parti=[]; dd=[]
    sh=[(px[i]-.0,ST[i][1]+.80*h) for i in range(4)]
    mano=[((sh[i][0]+sh[i+1][0])/2,(sh[i][1]+sh[i+1][1])/2-.085) for i in range(3)]
    for i in range(4):
        x,y=px[i],ST[i][1]; su=mano[i] if i<3 else (x+.17,y+1.02*h); giu=mano[i-1] if i else (x-.13,y+.50*h); piedi=[(x-.12,y),(x+.085,y)] if i<3 else [(x-.075,y),(x+.06,y)]
        d,c=lato((x,y-.012 if i<3 else y),h,1,testa=.30,busto=.16 if i<3 else .04,mani=[su,giu],piedi=piedi); parti+=[corpo(d,2250,.5,c=(.3,.6)),cuore(*c,.045 if i==0 else .03,70 if i==0 else 30)]
    for i,(x,y) in enumerate(ST):
        parti.append(filo(np.array([(x,y),(x+W,y)]),520,.003,(1.6,3.6),(.15,.45),.01)); 
        if i<3: parti.append(filo(np.array([(x+W,y),(x+W,y+.27)]),240,.003,(1.2,3),(.15,.45)))
        n=600;u=rng.uniform(0,W,n);v=rng.random(n)**2*.34;parti.append(np.c_[x+u,y-v,rng.normal(0,.05,n),stelle(n,(.4,1.8),0,(.1,.5))])
    parti.append(faro(1.0,.93,150,.14,.5)); chiudi('salita',parti,lambda n:np.c_[(u:=rng.uniform(-1,1.1,n)),-.95+(u+1)*.45-rng.random(n)*.35,rng.normal(0,.2,n),stelle(n,(.2,1.2),0)])
def famiglia():
    from PIL import Image,ImageDraw,ImageFont
    y=-.74; A=(-.17,y);B=(.27,y);F=(.05,y); hm=(-.035,y+.335),(.137,y+.325)
    a,ca=dietro(A,.86,[(-.285,y+.40),hm[0]],largo=1.06); b,cb=dietro(B,.80,[hm[1],(.385,y+.37)],capelli=1,veste=1); f,cf=dietro(F,.44,hm,testa=0)
    G=(-.47,y); g_,cg=dietro(G,.56,[(-.585,y+.655),(-.375,y+.28)],testa=-.5)
    parti=[corpo(a,3000,.5),corpo(b,2900,.5),corpo(f,1100,.5),corpo(g_,1500,.5),cuore(*ca,.05,80),cuore(*cb,.03,40),cuore(*cf,.025,30),cuore(*cg,.025,30)]
    im=Image.new('L',(1000,320));fo=ImageFont.truetype(sys.argv[1],270);x=70
    for ch in 'LIFE': ImageDraw.Draw(im).text((x,10),ch,font=fo,fill=255); x+=fo.getlength(ch)+62
    m=np.argwhere(np.array(im)>128); cx=(m[:,1].min()+m[:,1].max())/2;cy=(m[:,0].min()+m[:,0].max())/2; k=1.62/(np.ptp(m[:,1])); n=4300; i=rng.integers(0,len(m),n); j=rng.normal(0,.003,(n,2)); parti.append(np.c_[(m[i,1]-cx)*k+j[:,0],(cy-m[i,0])*k+.74+j[:,1],np.zeros(n),stelle(n,(1.3,3.8),.008,(.35,.75))])
    n=500; parti.append(np.c_[rng.uniform(-1,1,n),rng.uniform(.05,1,n),rng.normal(0,.2,n),stelle(n,(.3,2),.02)])
    chiudi('famiglia',parti,lambda n:(lambda x:np.c_[x,-.745-.10*x*x-np.abs(rng.normal(0,1,n))**2*.018,rng.normal(0,.05,n),stelle(n,(.9,2.6),.002,(.1,.5))])(arco(n)))
persona();groviglio(0);groviglio(1);albero();salita();famiglia()
(pathlib.Path(__file__).parent.parent/'life/foto/figure.bin').write_bytes(b''.join(TUTTE))
