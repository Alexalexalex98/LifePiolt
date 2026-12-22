import sys,json;sys.path.insert(0,'kit')
import synth as K;from synth import *
L,S=init(30.6);W=json.load(open('02-ciao-theia/w.json'));at=lambda i:W[i]['s']
drop=at(25)-.62;hand=at(28)-.1;wr=at(32)-.25;ok=at(38)-.08;rem=at(39)-.05;road=at(45)-.12;go=at(47)-.1;live=at(51)-.25;end=at(60)-.35
def pad(a,b,notes,g):
    t=tt(b-a);add(L,sum(np.sin(2*np.pi*hz(m)*t*(1+.001*i))+.25*np.sin(4*np.pi*hz(m)*t) for i,m in enumerate(notes))*np.minimum(1,t/.5)*np.minimum(1,(t[-1]-t)/.6),a,g)
def drip(f=900,d=.18):t=tt(d);return np.sin(2*np.pi*(f*t+1500*t*t))*np.exp(-20*t)
def tick():return nz(.012,2500,9000)*np.exp(-tt(.012)*300)
def heart():t=tt(.3);return np.sin(2*np.pi*(52*t+3*(1-np.exp(-20*t))))*np.exp(-13*t)
# notte tesa: orologio, battito, accordo cupo
pad(0,at(15),(38,45,50),.05);[add(S,tick(),i*.5,.5,(-1)**i*.3) for i in range(int(at(15)/.5))]
a=1.2
while a<at(15)-.1: add(S,heart(),a,.5);add(S,heart(),a+.17,.35);a+=max(.42,.85-a*.07)
for i in(9,11,13): add(S,boom(),at(i),.45);add(S,pop(300),at(i),.3)
for i in range(12): add(S,pop(330+22*i),at(13)+.24+i*.075,.16,(-1)**i*.5)
t=tt(at(15)-at(13));add(S,nz(len(t)/SR,300,5000)*(t/t[-1])**3,at(13),.16)
pad(at(15)-.1,drop+.3,(41,48,53,57),.04);add(S,whoosh(.6),at(19),.12)
# goccia e alba
add(S,whoosh(.5),drop-.05,.22);add(S,drip(420,.3),drop+.4,.6);add(S,boom(),drop+.42,.35);[add(S,drip(700+130*i,.14),drop+.5+i*.055,.2,(-.5,.5)[i%2]) for i in range(7)]
[add(S,bell(f),drop+.62+i*.06,.09) for i,f in enumerate((523,659,784,988,1175))]
# musica allegra e leggera da qui
bt=60/112;ch=[(60,64,67),(57,60,64),(65,69,72),(67,71,74)];a=drop+.62;k=0
while a<end-.2:
    c=ch[(k//4)%4]
    for q in range(2): 
        t=tt(.35);add(L,(np.sin(2*np.pi*hz(c[(k*2+q)%3]+12)*t)+.5*np.sin(2*np.pi*3*hz(c[(k*2+q)%3]+12)*t)*np.exp(-30*t))*np.exp(-11*t),a+q*bt/2,.085,(-.35,.35)[q])
    if k%4==0: pad(a,a+bt*4,c,.018)
    if a<live:
        add(L,kick(),a,.22 if k%2==0 else .0);add(L,hat(),a+bt/2,.06,.3)
        t=tt(bt*.8);add(L,np.sin(2*np.pi*hz(c[0]-24)*t)*np.minimum(1,t/.02)*np.exp(-4*t),a,.16)
        if k%2: add(L,clap(),a,.05)
    k+=1;a+=bt
for i in range(15): add(S,drip(500+45*i,.12),hand+.3+i*.03,.13,(-1)**i*.5)
add(S,pop(560),wr+.1,.2);m=at(37)+.38-at(34);[add(S,tick(),at(34)+i*m/24+rg.random()*.008,.9) for i in range(24)]
add(S,whoosh(.35),ok-.15,.2);add(S,pop(700),ok,.3);add(S,nz(.25,1200,8000)*np.exp(-tt(.25)*12),ok+.25,.22);add(S,pop(880),ok+.72,.3);add(S,bell(1319),ok+.74,.1)
for i in range(4): add(S,bell(1568 if i%2 else 1319),rem+.08+i*.11,.1)
add(S,pop(420),at(43),.25);add(S,whoosh(.6),road-.1,.16);[add(S,pop(523*2**(n/12)),road+.12+i*.11,.24) for i,n in enumerate((0,2,4,7,12))]
h0=go+.35;hd=(live-.05-h0)/4
for i in range(4): add(S,drip(480,.16),h0+i*hd,.22);add(S,pop([523,587,659,784][i]*1.0),h0+(i+1)*hd,.28)
add(S,whoosh(.8),live,.14);add(S,drip(420,.2),at(55)-.1,.2);[add(S,bell(f),at(53)+i*.18,.04) for i,f in enumerate((784,659,523))]
add(S,whoosh(.4),end-.35,.25);add(S,boom(),end,.5);[add(S,bell(f),end+.05+i*.03,.09) for i,f in enumerate((523,659,784,1047))];add(S,pop(900),at(60),.25)
finish('02-ciao-theia/voce.wav','02-ciao-theia/mix.wav')
