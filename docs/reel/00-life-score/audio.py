import sys;sys.path.insert(0,'kit')
import synth as K;from synth import *
L,S=init(29.6);base(28.8,[(2.0,3.4),(11.5,12.3)],3.4,6.5)
for i in range(29): add(S,click(),i/15,.45)
add(S,boom(),2.0,.6);add(S,bell(660),2.05,.12);t=tt(.8);add(S,nz(.8,500,9000)*(t/.8)**3,2.6,.12)
add(S,pop(520),3.44,.3);add(S,whoosh(.6),5.1,.22);add(S,pop(700),5.4,.15)
for i,x in enumerate((6.52,7.16,8.0,8.6,9.08)): add(S,whoosh(.25),x-.08,.1);add(S,pop([523,587,659,784,880][i]),x+.03,.35,(-.3,.3)[i%2])
add(S,whoosh(.35),9.55,.15);add(S,whoosh(.5),10.1,.3);add(S,boom(),10.58,.7);[add(S,bell(f),10.62+i*.05,.1) for i,f in enumerate((523,659,784,1047))];add(S,scratch(.42),10.8,.18)
add(S,boom(),11.52,.5);add(S,whoosh(.4),12.2,.25);add(S,pop(420),13.0,.4);add(S,boom(),13.05,.5);add(S,scratch(.34),13.2,.18);add(S,scratch(.55),14.27,.16)
add(S,whoosh(.5),15.15,.28);add(S,pop(784),16.97,.35);add(S,bell(988),17.0,.07);add(S,pop(440),17.86,.35);add(S,whoosh(.4),18.5,.15);add(S,pop(560),18.94,.35);add(S,scratch(.38),19.8,.18)
add(S,whoosh(.4),20.35,.2);add(S,pop(560),20.62,.25);add(S,pop(760),20.86,.25);[add(S,click(),21.1+i*.052+rg.random()*.01,.4) for i in range(26)]
add(S,whoosh(.7),23.0,.3);[add(S,pop(500+40*i),23.24+i*.05,.12) for i in range(7)];add(S,whoosh(.9),23.8,.12);add(S,whoosh(.5),25.5,.3)
add(S,boom(),25.92,.6);[add(S,bell(f),25.96+i*.03,.09) for i,f in enumerate((440,554,659,880))];add(S,pop(784),26.72,.2);add(S,pop(900),27.94,.3)
finish('00-life-score/voce.mp3','00-life-score/mix.wav')
