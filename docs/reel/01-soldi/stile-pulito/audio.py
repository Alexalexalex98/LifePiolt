import sys;sys.path.insert(0,'kit')
import synth as K;from synth import *
L,S=init(23.8)
# base morbida: accordi leggeri e battito basso, senza batteria piena
bt=60/104;ch=[(57,60,64),(53,57,60),(48,55,60),(55,59,62)];a=.0;k=0
while a<23:
    c=ch[(k//4)%4];t=tt(.5)
    if not(1.9<a<3.9 or 11.2<a<12.5):
        for q in range(2): add(L,(np.sin(2*np.pi*hz(c[(k+q)%3]+12)*t)+.3*np.sin(4*np.pi*hz(c[(k+q)%3]+12)*t))*np.exp(-9*t),a+q*bt/2,.09,(-.3,.3)[q])
        if k%2==0 and a>3.9: add(L,kick(),a,.3)
        if a>7.2: add(L,hat(),a+bt/2,.06,.3)
    if k%4==0: t=tt(bt*4);add(L,sum(np.sin(2*np.pi*hz(m-12)*t) for m in c)*np.minimum(1,t/.3)*np.minimum(1,(t[-1]-t)/.4),a,.03)
    k+=1;a+=bt
def click():return nz(.02,1500,9000)*np.exp(-tt(.02)*220)
def scratch(d):t=tt(d);return nz(d,2500,9000)*(.5+.5*np.sin(2*np.pi*19*t))*np.sin(np.pi*t/d)
add(S,bell(1047),0,.14);add(S,bell(1319),.1,.12)
add(S,boom(),1.9,.5);[add(S,click(),2.2+i*.04*(1+i*.012),.4) for i in range(24)];add(S,boom(),3.0,.4)
add(S,pop(520),4.02,.25);add(S,pop(700),4.2,.2);add(S,click(),4.62,.8);add(S,whoosh(.7),4.8,.12);add(S,pop(420),5.58,.45);add(S,bell(784),5.62,.08)
add(S,whoosh(.55),6.85,.32);add(S,boom(),7.28,.35)
for x,f in((8.1,523),(9.06,587),(10.02,659)): add(S,whoosh(.28),x-.2,.14);add(S,pop(f),x,.35);add(S,scratch(.32),x+.2,.1)
add(S,boom(),11.24,.5);add(S,boom(),12.52,.8);add(S,clap(),12.52,.25)
for i in range(4): add(S,pop(660+70*i),13.07+i*.33,.25,(-.4,.4)[i%2]);add(S,scratch(.34),13.14+i*.33,.1);add(S,whoosh(.3),12.98+i*.33,.09)
add(S,whoosh(.5),14.25,.25);add(S,scratch(.45),14.74,.2);add(S,boom(),14.8,.4)
add(S,pop(560),16.44,.25);add(S,pop(760),16.68,.25);[add(S,click(),16.86+i*.052+rg.random()*.01,.45) for i in range(18)]
add(S,pop(500),18.46,.2);add(S,click(),18.95,.8);[add(S,click(),19.05+i*.05,.25) for i in range(10)];[add(S,bell(f),19.56+i*.07,.12) for i,f in enumerate((784,988,1175))]
add(S,whoosh(.5),20.1,.3);add(S,boom(),20.44,.6);[add(S,bell(f),20.5+i*.03,.09) for i,f in enumerate((440,554,659,880))];add(S,pop(900),21.7,.3)
finish('01-soldi/voce.mp3','01-soldi/stile-pulito/mix.wav')
