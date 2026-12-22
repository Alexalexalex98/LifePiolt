import sys,json;sys.path.insert(0,'kit')
import synth as K;from synth import *
L,S=init(35);W=json.load(open('r3/w.json'));at=lambda i:W[i]['s'];en=lambda i:W[i]['e']
th=at(13)-.3;snap=en(16)+.1;scan=at(17)-.3;cal=at(20)-.3;prot=at(22)-.25;salt=at(26)-.12;voto=at(29)-.25;stop=at(32);ah=at(35);imp=at(58)-.12;calm=at(36)-.15;foto=at(41)-.25;num=at(49)-.25;comm=en(54)+.12;end=at(55)-.35
tick=lambda:nz(.014,1800,7000)*np.exp(-tt(.014)*260)
def drip(f,d=.16):t=tt(d);return np.sin(2*np.pi*(f*t+1500*t*t))*np.exp(-20*t)
def roll(a,b,g=.5):
    x=a;i=0
    while x<b: add(S,tick(),x,g,(-1)**i*.35);x+=.062;i+=1
def bass(a,m,d=.4,g=.2):t=tt(d);add(L,np.sin(2*np.pi*hz(m)*t)*np.minimum(1,t/.01)*np.exp(-5*t),a,g)
def pluck(a,m,g=.08,p=0):t=tt(.32);add(L,(np.sin(2*np.pi*hz(m)*t)+.4*np.sin(6*np.pi*hz(m)*t)*np.exp(-30*t))*np.exp(-12*t),a,g,p)
# gancio: colpo subito, slot che gira
add(S,boom(),0,.6);add(S,whoosh(.35),0,.25);roll(0,th+.25);add(S,boom(),at(8),.35)
bt=60/116
def groove(a,b,chs,full=True):
    k=0;x=a
    while x<b-.1:
        c=chs[(k//4)%len(chs)]
        for q in range(2):pluck(x+q*bt/2,c[(k*2+q)%3]+12,.075,(-.35,.35)[q])
        bass(x,c[0]-24)
        if full:
            if k%2==0:add(L,kick(),x,.24)
            else:add(L,clap(),x,.07)
            add(L,hat(),x+bt/2,.06,.3)
        k+=1;x+=bt
groove(.0,th,[(57,60,64),(53,57,60)])
[add(S,pop(500+90*i),th+.1+i*.09,.15) for i in range(3)];add(S,bell(1760),th+.8,.08);add(S,bell(1760),th+.95,.08)
add(S,nz(.05,1500,9000)*np.exp(-tt(.05)*70),snap-.07,.9);add(S,nz(.08,900,7000)*np.exp(-tt(.08)*50),snap+.06,.7);add(S,whoosh(.4),scan+.25,.2)
groove(scan+.3,voto,[(60,64,67),(57,60,64),(65,69,72),(67,71,74)])
add(S,pop(700),at(17),.3);add(S,pop(820),at(19),.3);add(S,whoosh(.3),cal-.05,.18)
for i in range(22):add(S,tick(),cal+.08+.8*(i/22)**1.7,.4)
add(S,bell(1319),cal+1,.1);add(S,pop(600),prot+.15,.28);add(S,pop(500),salt+.1,.28)
t=tt(1.5);add(S,nz(1.5,3500,11000)*np.minimum(1,t/.2)*np.minimum(1,(1.5-t)/.3),salt+.25,.12)
# suspense e colpo
roll(voto,stop+.05,.6);t=tt(stop-voto);add(S,nz(len(t)/SR,200,3000)*(t/t[-1])**2,voto,.12)
for a in(stop+.02,stop+.28):add(S,boom(),a,.6);add(S,bell(392),a,.12)
[add(S,np.sin(2*np.pi*(f*tt(.35)-60*tt(.35)**2))*np.exp(-5*tt(.35)),ah-.02+i*.17,.12) for i,f in enumerate((392,330))]
# pagella
groove(imp,calm,[(57,60,64),(65,69,72)],False);add(S,whoosh(.35),imp,.18)
for i in range(4):add(S,pop([420,470,520,880][i]),imp+.95+i*.42,.32)
add(S,bell(1568),imp+2.25,.1)
groove(calm,end-.1,[(60,64,67),(65,69,72),(57,60,64),(67,71,74)]);[add(S,bell(f),calm+i*.06,.08) for i,f in enumerate((659,784,988,1319))];add(S,whoosh(.5),calm+.55,.12)
for i in range(5):add(S,nz(.1,700,5000)*np.exp(-tt(.1)*35),foto+.05+i*.13,.4,(-1)**i*.4)
add(S,whoosh(.35),at(45)-.2,.18);add(S,pop(560),num+.05,.3);add(S,pop(700),num+.15,.3);add(S,pop(950),comm,.35);add(S,bell(1319),comm+.05,.08)
# BOZZA: Theia «parla» a suoni finche' non arriva il file della voce
for w in W:
    if w.get('th'):
        for j in range(max(1,len(w['t'])//3)):add(S,drip(620+70*((len(w['t'])*7+j*5)%6),.1),w['s']+j*.085,.2)
add(S,whoosh(.4),end-.35,.25);add(S,boom(),end,.5);[add(S,bell(f),end+.05+i*.03,.09) for i,f in enumerate((523,659,784,1047))];add(S,pop(900),at(55),.25)
finish('r3/voce.wav','r3/mix.wav')
