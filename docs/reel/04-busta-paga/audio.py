import sys,json;sys.path.insert(0,'kit')
import synth as K;from synth import *
T_=float(open('r5e/dur.txt').read());L,S=init(T_);W=json.loads(open('r5e/words.js').read()[8:]);s=lambda i:W[i]['s'];e=lambda i:W[i]['e']
B=s(6)-.12;C=s(7)-.25;D=s(14)-.2;E=s(20)-.25;F=s(27)-.3;G=s(39)-.25;H=s(45)-.3;Z=s(51)-.2
def bass(a,m,d=.42,g=.2):t=tt(d);x=np.sin(2*np.pi*hz(m)*t)+.25*np.sin(4*np.pi*hz(m)*t);add(L,x*np.minimum(1,t/.008)*np.exp(-4.5*t),a,g)
def pluck(a,m,g=.08,p=0):t=tt(.4);add(L,(np.sin(2*np.pi*hz(m)*t)+.35*np.sin(4*np.pi*hz(m)*t)*np.exp(-14*t)+.15*np.sin(6*np.pi*hz(m)*t)*np.exp(-30*t))*np.exp(-9*t)*np.minimum(1,t/.004),a,g,p)
def pad(a,d,ch,g=.02):
    t=tt(d);env=np.minimum(1,t/.35)*np.minimum(1,(t[-1]-t)/.35)
    for i,m in enumerate(ch):
        for dt in(-.0025,.0025):add(L,np.sin(2*np.pi*hz(m)*(1+dt)*t)*env,a,g,(-.4,.4)[dt>0])
def rise(a,b,g=.16):
    d=b-a;t=tt(d);x=nz(d,500,6000)*(t/d)**3;add(S,x,a,g)
def coinS(a,g=.1,p=0,f=2093):t=tt(.5);add(S,(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.5*t))*np.exp(-9*t)*np.minimum(1,t/.002),a,g,p)
bt=60/112
def groove(a,b,chs,k_=1,cl_=1,arp=1):
    k=0;x=a
    while x<b-.12:
        c=chs[(k//4)%len(chs)]
        if k%4==0:pad(x,min(bt*4+.3,b-x+.2),c)
        if arp:
            for q in range(4):
                if x+q*bt/4<b:pluck(x+q*bt/4,c[(k*4+q)%3]+12*(1+(q==2)),.045,(-.5,.2,.5,-.2)[q])
        bass(x+(bt/2 if k%4==3 else 0),c[0]-24)
        if k_:add(L,kick(),x,.34)
        if cl_ and k%2:add(L,clap(),x,.09)
        if k_:add(L,hat(),x+bt/2,.07,.3)
        k+=1;x+=bt
am,fa,do,so=(57,60,64),(53,57,60),(60,64,67),(55,59,62)
# gancio: la busta piomba
add(S,whoosh(.32),0,.35);add(S,boom(),.29,1.0)
for i in range(7):coinS(.36+i*.06,.05,(-1)**i*.5,1760+140*i)
groove(.29,B,[am,fa],1,1);rise(B-.5,B,.12)
# sicuro? busta che si apre, carta
add(S,boom(),B+.1,.45);d=max(.7,C-B-.35);t=tt(d);add(S,nz(d,1800,8000)*(.55+.45*np.sin(2*np.pi*13*t))*np.sin(np.pi*t/d),B+.3,.16);pad(B,C-B+.3,am,.03)
# Theia e lente
for i in range(3):add(S,pop(520+90*i),C+.06+i*.08,.16)
groove(C+.15,D,[do,so],0,0);add(S,whoosh(.45),C+.05,.18);add(S,pop(760),s(12),.35);add(S,bell(1319),s(12)+.05,.09)
# calendario: blocchi che salgono, poi le tre giornate lunghe
add(S,whoosh(.35),D-.12,.2);groove(D+.05,E,[fa,so],1,0)
for i in range(6):add(S,pop(300+45*i),D+.08+i*.07,.12)
for i in range(3):add(S,pop(560+150*i),s(18)-.03+i*.17,.4);add(S,bell(1047*(1,1.25,1.5)[i]),s(18)-.03+i*.17,.06)
# bilancia: niente batteria, le sei ore cadono
pad(E,F-E+.2,am,.03);add(S,whoosh(.3),E-.1,.18)
for i in range(6):a=E+.22+i*.13+.34;add(S,pop(260),a,.35);coinS(a,.07,.35,1568+90*i)
rise(s(24)-.4,s(24),.12);add(S,boom(),s(24)-.02,.9);pluck(s(24),57,.2);pluck(s(24),64,.16)
# foto e telefono
fl=s(28)+.12;groove(F+.05,G,[do,so,am,fa]);add(S,nz(.05,1500,9000)*np.exp(-tt(.05)*70),fl-.05,.8);add(S,nz(.08,900,7000)*np.exp(-tt(.08)*50),fl+.05,.6);add(S,whoosh(.4),fl+.05,.2)
add(S,pop(620),fl+.57,.26);add(S,pop(740),fl+.74,.26);add(S,whoosh(.45),s(34)-.15,.22);add(S,pop(880),s(35),.38);add(S,bell(1568),s(35)+.03,.09)
# Theia
groove(G+.1,H,[fa,do],0,1);[add(S,bell(f),G+.1+i*.06,.07) for i,f in enumerate((659,784,988,1319))];add(S,pop(660),s(41),.3)
# domanda e finale
add(S,whoosh(.35),H-.1,.2);pad(H,Z-H+.2,am,.035)
for i in range(12):coinS(H+.05+.03*i,.022,(-1)**i*.5,1568)
t=tt(.5);add(S,np.sin(2*np.pi*(620*t-420*t*t))*np.exp(-5*t)*np.minimum(1,t/.02),s(48),.12)
rise(Z-.45,Z,.12);add(S,boom(),Z,.8);[add(S,bell(f),Z+.04+i*.04,.09) for i,f in enumerate((523,659,784,1047))];groove(Z+.02,T_-.4,[do,fa])
finish(sys.argv[1] if len(sys.argv)>1 else 'r5e/voce.wav','r5e/mix.wav')
