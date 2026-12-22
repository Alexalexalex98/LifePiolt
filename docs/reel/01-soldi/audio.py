import sys;sys.path.insert(0,'kit')
import synth as K;from synth import *
L,S=init(23.8);T=23.8
music(3.98,20.4,118,[(50,57,62,65),(46,53,58,62),(41,53,57,60),(48,55,60,64)],[(11.2,12.5)])
add(S,bell(880),.15,.2);add(S,bell(1175),.27,.2);add(S,whoosh(.4),0,.15)
for i in range(26): add(S,pop(1100-i*26),1.98+i*.052,.09,(-1)**i*.5)
add(S,boom(),2.95,.55);t=tt(1);add(S,nz(1,400,9000)*t**3,2.98,.14)
for x in(3.98,8.05,20.45): add(S,whoosh(.6),x-.4,.3);add(S,boom(),x,.45)
add(S,whoosh(.5),5.5,.25);add(S,pop(600),6.12,.35);add(S,whoosh(.5),6.75,.14)
for x,f in((8.14,523),(9.1,587),(10.06,659)): add(S,pop(f),x,.35);add(S,bell(f*2),x,.07)
add(S,bell(440),11.52,.12);t=tt(.95);add(S,nz(.95,500,9000)*(t/.95)**3,11.6,.2);add(S,boom(),12.6,.8)
for i in range(4): add(S,pop(700+90*i),13.5+i*.13,.25,(-.4,.4)[i%2])
add(S,boom(),14.64,.9);add(S,clap(),14.64,.35)
for i in range(29): add(S,hat(.03),16.5+i*.045+rg.random()*.012,.15)
add(S,whoosh(.4),18.3,.2);[add(S,hat(.03),19.05+i*.05,.14) for i in range(11)]
[add(S,bell(f),19.62+i*.07,.14) for i,f in enumerate((784,988,1175,1568))]
[add(S,bell(f),20.5+i*.02,.1) for i,f in enumerate((440,554,659,880))];add(S,pop(784),21.05,.25);add(S,pop(1047),21.72,.3)
finish('01-soldi/voce.mp3','01-soldi/mix.wav')
