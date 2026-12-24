# musica ed effetti dei reel 5, 6, 7: python3 kit/audio3.py r6|r7|r8
import sys,json;sys.path.insert(0,'kit')
import synth as K;from synth import *
D_=sys.argv[1];T_=float(open(D_+'/dur.txt').read());L,S=init(T_);W=json.loads(open(D_+'/words.js').read()[8:].split(',FINE=')[0]);FINE=float(open(D_+'/words.js').read().split('FINE=')[1]);s=lambda i:W[i]['s']
def bass(a,m,d=.42,g=.2):t=tt(d);x=np.sin(2*np.pi*hz(m)*t)+.25*np.sin(4*np.pi*hz(m)*t);add(L,x*np.minimum(1,t/.008)*np.exp(-4.5*t),a,g)
def pluck(a,m,g=.08,p=0):t=tt(.4);add(L,(np.sin(2*np.pi*hz(m)*t)+.35*np.sin(4*np.pi*hz(m)*t)*np.exp(-14*t))*np.exp(-9*t)*np.minimum(1,t/.004),a,g,p)
def pad(a,d,ch,g=.02):
    t=tt(d);env=np.minimum(1,t/.35)*np.minimum(1,(t[-1]-t)/.35)
    for m in ch:
        for dt in(-.0025,.0025):add(L,np.sin(2*np.pi*hz(m)*(1+dt)*t)*env,a,g,(-.4,.4)[dt>0])
def rise(a,b,g=.12):d=b-a;t=tt(d);add(S,nz(d,500,6000)*(t/d)**3,a,g)
def coinS(a,g=.05,p=0,f=2093):t=tt(.4);add(S,(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.5*t))*np.exp(-10*t)*np.minimum(1,t/.002),a,g,p)
def wood(a,f=320,g=.25,p=0):t=tt(.12);add(S,(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.7*t))*np.exp(-42*t)+.25*nz(.12,600,4000)*np.exp(-90*t),a,g,p)
wsh=lambda a,g=.18,d=.4:add(S,whoosh(d),a,g)
po=lambda a,f=600,g=.3:add(S,pop(f),a,g)
be=lambda a,f=1047,g=.07:add(S,bell(f),a,g)
am,fa,do,so,em,dm=(57,60,64),(53,57,60),(60,64,67),(55,59,62),(52,55,59),(50,53,57)
def groove(a,b,chs,bpm,k_=1,cl_=1,arp=1,st=0):
    bt=60/bpm;k=0;x=a
    while x<b-.1:
        c=chs[(k//4)%len(chs)]
        if k%4==0:pad(x,min(bt*4+.3,b-x+.2),c)
        if arp:
            for q in range(4):
                if x+q*bt/4<b:pluck(x+q*bt/4,c[((k*4+q)*(1+st))%3]+12*(1+(q==(2,1,3)[st])),.045,(-.5,.2,.5,-.2)[q])
        bass(x+(bt/2 if k%4==3 else 0),c[0]-24)
        if st==1:bass(x+bt*.75,c[2]-24,.2,.12)
        if k_:add(L,kick(),x,.36);add(L,hat(),x+bt/2,.07,.3)
        if cl_ and k%2:add(L,clap(),x,.1)
        k+=1;x+=bt
def finale(Z,ch,bpm,st):
    rise(Z-.45,Z);add(S,boom(),Z,.8);[be(Z+.04+i*.04,f,.09) for i,f in enumerate((523,659,784,1047))];groove(Z+.02,T_-.3,ch,bpm,st=st)

def sw(a,d=.42,g=.13,p=0):t=tt(d);add(S,nz(d,1800,7500)*np.sin(np.pi*t/d)**1.5*(.75+.25*np.sin(2*np.pi*9*t)),a,g,p)
def ck(a,g=.5):add(S,K.click(),a,g);po(a+.02,900,.16)
def curva(a,g=.09):[po(a+i*.04,700+70*i,g) for i in range(3)]
X=lambda a:wsh(a-.1,.17,.32)
def comm(Z,i_,da,n,chs,bpm,st,v=9):
    # finale «scrivi un commento»: il campo arriva, si scrive, parte l'invio; la musica resta fino in fondo
    X(Z);groove(Z,T_-.25,chs,bpm,1,1,1,st);po(Z+.04,500,.28);wsh(i_,.12,.4);po(i_+.12,420,.24);sw(i_+.35,.35)
    for k in range(n):wood(da+k/v,520+70*(k%3),.07)
    be(da+n/v+.05,1319,.07);be(da+n/v+.17,1568,.07)
if D_=='a6':
    B,C,D,E,E2,F,G,H=s(6)-.12,s(10)-.15,s(14)-.05,s(19)-.12,s(22)-.1,s(25)-.15,s(32)-.2,s(41)-.12
    groove(0,B,[am,fa],100,1,0)
    for a in(.42,.86,1.3):po(a+.03,430,.28);sw(a+.34,.22,.2)
    sw(.25,.22,.2);X(B);po(B+.03,560,.3);groove(B,E,[do,so,am,fa],100);curva(s(6));be(s(9),1319);sw(s(9)+.12,.3)
    X(C);po(C+.03,480,.28);po(s(11)-.04,640,.24);[po(s(11)+.13+i*.09,760+90*i,.16) for i in range(3)];ck(s(13)+.24)
    sw(D+.02,.42);po(s(17)-.05,520,.34);X(s(17)-.05);be(s(18)+.1,1047,.05)
    for i in(19,20,21):add(S,boom(),s(i)-.03,.22);po(s(i)-.03,380+60*(i-19),.34)
    X(E2);groove(E2,F,[fa,so],100);po(E2+.05,500,.28);sw(s(24)+.05,.32);X(F);pad(F,s(27)-F,am,.035);po(F+.04,600,.3);[wood(F+.1+i*.25,600+(i%2)*120,.09) for i in range(10)];po(s(27)-.08,460,.28);groove(s(27)-.1,G,[am,fa],100,1,0);po(s(29)-.05,700,.25);be(s(31),1319,.06)
    X(G);groove(G,H,[do,so,am],100);[(sw(s(k)-.42,.45),po(s(k)-.04,540+110*i,.32),be(s(k),(784,880,1047)[i],.045)) for i,k in enumerate((37,38,40))];[wsh(s(k)-.2,.13,.4) for k in(38,40)]
    X(H);pad(H,FINE-H+.2,am,.035);po(H+.16,440,.26);ck(s(44)+.1,.6);be(s(44)+.16,1568,.08);finale(FINE,[do,fa],100,0)
elif D_=='a9':
    B,C,D,E,E2,F,G,H,I,J,K_=[s(i)-g for i,g in((9,.12),(13,.12),(16,.1),(22,.12),(25,.1),(32,.12),(43,.12),(55,.12),(63,.12),(69,.1),(77,.15))]
    groove(0,B,[am,fa],98,1,0,1,2);sw(.15,.4);be(.6,1319,.07);po(s(5),330,.34);X(B);po(B+.04,560,.3);curva(s(9));be(s(12),1319)
    groove(B,F,[fa,do,so,am],98,1,1,1,2);X(C);po(C+.04,480,.3);po(C+.36,640,.2);ck(s(15)+.12);be(s(15)+.22,1047,.06)
    X(D);[po(D+.05+i*.06,500+60*i,.16) for i in range(4)];[(wsh(s(17)+.12+i*.17,.09,.3),po(s(17)+.5+i*.17,520+70*i,.24)) for i in range(6)]
    X(E);[(po(x,460+90*i,.3),sw(x,.3,.08)) for i,x in enumerate((E+.05,s(23)-.05,s(24)-.05))];po(s(24)+.24,760,.18);po(s(24)+.44,840,.18);X(E2);po(E2+.05,520,.3);sw(s(31)+.02,.35)
    X(F);groove(F,G,[am,fa],98);sw(F+.1,.5);po(s(36)+.12,560,.28);wsh(s(37)-.35,.14,.4);wsh(s(39)-.1,.14,.4);po(s(39)-.03,640,.28);[be(s(40)+i*.13,1568,.06) for i in range(3)]
    X(G);groove(G,H,[do,so],98);[(ck(s(44)-.02+i*.3,.4),po(s(44)-.08+i*.3,480+80*i,.22)) for i in range(3)];rise(s(49),s(53)-.1,.1);po(s(53)-.05,700,.36);be(s(54)-.05,1175,.09);be(s(54)+.08,1568,.09)
    X(H);groove(H,J,[fa,do,so],98,1,1,1,2);po(H+.05,500,.28);sw(s(57)+.05,.5);be(s(57)+.5,1319,.07);X(I);po(I+.04,460,.28);sw(s(66)+.12,.5);wood(s(66)+.6,200,.24);sw(s(68)+.1,.45);wood(s(68)+.52,240,.24)
    X(J);groove(J,K_,[fa,do],98,1,1,1,2);po(J+.04,520,.28);po(s(72)-.03,620,.26);[be(s(74)+i*.09,f,.075) for i,f in enumerate((1047,1319,1568))];sw(s(76)+.05,.35)
    for i,k in enumerate((77,78,79,81,82)):add(S,boom(),s(k)-.03,.22);po(s(k)-.03,360+55*i,.28)
    pad(K_,FINE-K_+.2,am,.035);finale(FINE,[fa,do],98,2)
elif D_=='a10':
    B,C,D,E,E2,F,F2,F3,G,G2,H,I,J,K_=[s(i)-g for i,g in((8,.12),(12,.12),(20,.1),(26,.12),(31,.08),(38,.12),(41,.1),(46,.1),(53,.12),(57,.1),(64,.12),(71,.12),(78,.14),(87,.15))]
    ch=[am,so,fa,do]
    groove(0,B,[am,fa],108,1,1,1,1);[po(.02+i*.1,420+90*i,.24) for i in range(3)];po(s(5),330,.34);X(B);po(B+.04,560,.3);curva(s(8));be(s(11),1319)
    groove(B,E2,ch,108,1,1,1,1);X(C);[po(C-.05+i*.07,500+70*i,.22) for i in range(3)];ck(s(15)+.18);wsh(s(17),.12,.4);[(ck(s(18)+.1+i*.17,.35),po(s(18)+.12+i*.17,560+110*i,.24)) for i in range(3)]
    X(D);[wood(s(21)+i*.1,420+80*i,.16) for i in range(3)];po(s(21)+.14,480,.3);be(s(25),1319,.07)
    X(E);po(E+.05,460,.3);ck(s(30),.6);wsh(s(30),.12,.25)
    X(E2);pad(E2,F-E2+.2,am,.04);go=s(37)-.03;st=(go-E2-.05)/3;[(wood(E2+.05+i*st,620,.26),bass(E2+.05+i*st,45,.25,.2)) for i in range(3)];po(go,760,.32);[be(go+i*.06,f,.08) for i,f in enumerate((1047,1319,1568))]
    X(F);groove(F,H,ch,108,1,1,1,1);po(F+.05,520,.32);X(F2);ck(s(43)+.06,.7);wsh(s(43)+.12,.16,.3);X(F3);po(F3+.04,480,.28);po(s(49)-.05,640,.26);be(s(49)+.1,1319,.06);po(s(51),520,.24);po(s(52)+.1,760,.26)
    X(G);po(G+.04,440,.3);wood(G+.27,260,.22);X(G2);sw(G2,.32,.1);[po(G2+.14+i*.06,560+60*i,.16) for i in range(4)];[wsh(s(61)-.05+i*.09,.12,.4) for i in range(2)];po(s(61)+.4,520,.32);be(s(61)+.5,1319,.07)
    X(H);groove(H,I,[fa,so],108,1,0,1,1);po(H+.05,420,.28);po(s(68)-.05,700,.36);be(s(68),1175,.09);be(s(68)+.13,1568,.09);[po(s(70)+i*.075,380+55*i,.13) for i in range(9)]
    X(I);groove(I,J,[am,fa],108,1,1,1,1);[po(I+.12+i*.09,460+50*i,.16) for i in range(7)];[po(s(75)+.02+i*.2,560+90*i,.3) for i in range(2)];sw(s(77)-.05,.35)
    X(J);groove(J,K_,[fa,do],108,1,1,1,1);[(sw(s(k)-.03,.28,.1),po(s(k),540+110*i,.32),be(s(k)+.06,(1047,1319,1568)[i],.06)) for i,k in enumerate((78,79,80))];X(s(82)-.05);po(s(82)+.04,500,.3);be(s(86),1568,.08)
    for i,k in enumerate((87,88,89,91)):add(S,boom(),s(k)-.03,.22);po(s(k)-.03,360+55*i,.28)
    pad(K_,FINE-K_+.2,am,.035);finale(FINE,[fa,do],108,1)
elif D_=='a11':
    B,C,D,E,F,G,H,I,J,K_,M,N=[s(i)-g for i,g in((7,.14),(10,.12),(12,.1),(19,.12),(20,.1),(23,.12),(25,.1),(33,.12),(36,.1),(41,.14),(45,.08),(46,.14))]
    ch=[do,so,am,fa]
    groove(0,B,[am,fa],112,1,1,1,2)
    for a,f in((.03,560),(s(2)-.08,640),(s(3)-.08,520),(s(4)-.03,700),(s(5)+.04,600),(s(6)+.07,760)):po(a,f,.26)
    rise(B-.35,B+.1,.1);sw(B,.5,.16);[po(B+.1+i*.05,900-70*i,.14) for i in range(7)];po(B+.42,330,.4);be(s(9),1319,.09);pad(B,C-B+.1,do,.035)
    for i,(a,b) in enumerate(((C,D),(E,F),(G,H),(I,J))):X(a);po(a+.04,460+60*i,.34);pad(a,b-a+.1,ch[i],.045);bass(a,ch[i][0]-24)
    X(D);groove(D,E,[do,so],112,1,1,1,2);[po(D+.06+i*.1,480+70*i,.24) for i in range(4)];sw(s(16)-.12,.45,.15);[wood(s(16)+.28+i*.05,360+60*i,.2) for i in range(4)];be(s(18)+.08,1568,.08)
    X(F);groove(F,G,[am,fa],112,1,1,1,2);po(F+.2,480,.28);[po(F+.15+i*.1,420+45*i,.09) for i in range(9)];be(s(22),1319,.08)
    X(H);groove(H,I,[fa,do,so],112,1,1,1,2);po(H+.05,520,.3);po(H+.17,640,.2);po(s(26)-.04,500,.28);[po(s(28)+i*.09,380+50*i,.12) for i in range(10)];be(s(32),1319,.08)
    X(J);groove(J,K_,[am,so],112,1,1,1,2);po(J+.1,480,.28);add(S,boom(),s(39)-.05,.5);[coinS(s(39)+i*.09,.06,0,1760+200*i) for i in range(4)]
    X(K_);pad(K_,M-K_,am,.04);[po(K_+.04+i*.09,460+80*i,.3) for i in range(4)];[wood(s(42)+i*.1,420+50*i,.16) for i in range(4)];rise(M-.5,M,.16)
    add(S,boom(),M,.8);[be(M+.02+i*.05,f,.09) for i,f in enumerate((523,784,1047,1568))];groove(M,N,[do],112,1,1,1,2)
    X(N);pad(N,FINE-N+.2,am,.04);[po(N+.07+i*.085,(420,560,480,640,520,700)[i%6],.16) for i in range(13)]
    [add(S,boom(),s(k)-.03,.2) for k in(47,48,51)];finale(FINE,[do,fa],112,2)
elif D_=='a12':
    S1,S2,S3,S4,S5,O,Q,R,U,V=[s(i)-g for i,g in((8,.12),(14,.1),(19,.1),(23,.1),(28,.1),(35,.16),(39,.1),(49,.1),(55,.12),(59,.16))]
    ch=[do,so,am,fa,so]
    groove(0,S1,[am,fa],112,1,1,1,2);po(.03,520,.26);po(s(3)-.05,640,.2);po(s(7)-.03,760,.24)
    for i,(a,b,q) in enumerate(((S1,S2,12),(S2,S3,18),(S3,S4,22),(S4,S5,27),(S5,O,34))):
        X(a);groove(a,b,[ch[i]],112,1,1,1,2);po(a+.05,440+50*i,.3);sw(s(q)+.16,.32,.12);wood(s(q)+.47,380+45*i,.34)
    [wood(s(34)+.55+k*.07,300+20*k,.1) for k in range(4)]
    X(O);pad(O,s(36)-O,fa,.04);po(O+.14,700,.32);rise(s(36)-.3,s(36)+.1,.1);sw(s(36),.6,.16);[po(s(36)+.42+i*.06,820-70*i,.16) for i in range(5)];be(s(38),1047,.09);groove(s(36),Q,[do],112,1,1,1,2)
    X(Q);groove(Q,R,[do,so,am],112,1,1,1,2)
    for k,f in((42,1047),(45,1175),(48,1319)):po(s(k)-.08,560,.26);be(s(k)+.04,f,.08)
    X(R);groove(R,U,[fa,so],112,1,1,1,2);po(R+.12,480,.26);sw(s(53)-.16,.3,.12);add(S,boom(),s(53)+.02,.5);[coinS(s(53)+.1+i*.09,.06,0,1760+200*i) for i in range(4)]
    X(U);pad(U,V-U,do,.045);po(U+.1,520,.3);add(S,boom(),s(58)-.03,.7);[be(s(58)-.02+i*.05,f,.085) for i,f in enumerate((523,784,1047,1568))]
    X(V);pad(V,FINE-V+.2,am,.04);[po(V+.06+i*.07,(420,560,480,640,520,700,600,760)[i],.16) for i in range(8)]
    [add(S,boom(),s(k)-.03,.2) for k in(60,61,64)];finale(FINE,[do,fa],112,2)
elif D_=='a13':
    S1,S2,S3,S4,S5,S6,S7,S8,V=[s(i)-g for i,g in((9,.12),(14,.14),(17,.12),(31,.12),(41,.1),(45,.12),(54,.12),(58,.12),(63,.16))]
    groove(0,S1,[am,fa],108,1,1,1,2);add(S,boom(),.15,.5);[po(.3+q*.07,500+70*q,.16) for q in range(4)];po(s(5)-.05,420,.26);po(s(7),620,.22);sw(S1-.24,.24,.1)
    X(S1);groove(S1,S2,[fa],108,1,1,1,2);sw(S1,.35,.12);wood(s(11)+.1,1500,.3);wood(s(11)+.17,900,.24)
    X(S2);groove(S2,S3,[do,so],108,1,1,1,2);[wood(s(15)-.02+i*.049,700+22*i,.09) for i in range(20)];be(S3-.48,1319,.09)
    X(S3);groove(S3,S4,[so,am,fa,do],108,1,1,1,2)
    for k,f in((18,440),(22,520),(24,600)):po(s(k)+.16,f,.3);sw(s(k)-.12,.26,.08)
    c=s(30)-.16;sw(c,.32,.12);add(S,boom(),c+.3,.6);[be(c+.34+i*.06,f,.07) for i,f in enumerate((784,1047,1319))]
    X(S4);groove(S4,S5,[do,fa],108,1,1,1,2);po(S4+.05,480,.24);po(S4+.33,600,.24);sw(s(36)-.05,.5,.13);[po(s(38)+.36+i*.16,560+90*i,.28) for i in range(3)]
    X(S5);pad(S5,S6-S5,am,.045);[wood(S5+.05+(i/9)**1.6*(s(44)-S5),520+30*i,.14) for i in range(9)];po(s(44)+.08,380,.32)
    X(S6);groove(S6,S7,[fa,so,am],108,1,1,1,2);po(S6+.12,360,.3);add(S,boom(),s(48),.4);sw(s(49)+.05,.5,.1);po(s(52)-.05,560,.28)
    X(S7);pad(S7,s(57)-S7,so,.045);rise(s(57)-.45,s(57)-.08,.1);add(S,boom(),s(57)-.08,.7);[be(s(57)+i*.05,f,.08) for i,f in enumerate((523,784,1047,1568))];groove(s(57)-.08,S8,[do],108,1,1,1,2)
    X(S8);groove(S8,V,[do,so],108,1,1,1,2);[be(s(59)+i*.12,(784,988,1175,1568)[i],.075) for i in range(4)]
    X(V);pad(V,FINE-V+.2,am,.04);[po(V+.06+i*.06,(420,520,480,600,560,700)[i],.16) for i in range(6)]
    [add(S,boom(),s(k)-.03,.2) for k in(64,67)];finale(FINE,[do,fa],108,2)
elif D_=='a14':
    B,C,C2,D,E,F,G,H=[s(i)-g for i,g in((5,.14),(9,.14),(12,.12),(19,.13),(24,.12),(29,.12),(33,.14),(41,.14))]
    [wood(i*.075,190+30*(i%2),.12) for i in range(4)];R=s(2)-.02;add(S,boom(),R,.5);wood(R,150,.4);[wood(R+.16+i*.17,170-12*i,.26-.06*i) for i in range(4)];pad(.0,B+.2,am,.035);[be(R+.12+i*.36,880,.035) for i in range(3)];sw(R+.1,.7,.1)
    X(B);groove(B,C,[am,fa],100,1,0);[po(B+hs_,520+40*i,.09) for i,hs_ in enumerate((.02,.06,.1,.14,.18))]
    for i in range(4):sw(B+.4+i*.3,.16,.16);wood(B+.42+i*.3,300-20*i,.16)
    po(s(8)-.05,380,.32);X(C);add(S,boom(),C+.02,.35);po(C+.04,560,.3);curva(s(9));po(s(10)-.05,480,.24);be(s(11)-.02,1319,.09);groove(C,D,[do,so,am,fa],100)
    X(C2);[(wsh(C2+.02+i*.14,.08,.35),po(C2+.44+i*.14,460+70*i,.22)) for i in range(6)];be(s(18),1568,.07)
    X(D);groove(D,F,[fa,do,so,am],100);po(D+.05,480,.28);po(s(21)-.05,620,.26);ck(s(23)+.45,.6);wsh(s(23)+.45,.12,.3)
    X(E);[(sw(s(k)-.1,.28,.15),po(s(k)-.03,520+110*i,.3),be(s(k)+.04,(784,988,1319)[i],.05)) for i,k in enumerate((25,26,28))]
    X(F);groove(F,G,[do,so],100);po(F+.05,500,.28);po(s(31)-.05,700,.2);ck(s(32)+.08,.6);be(s(32)+.14,1568,.09)
    X(G);groove(G,H,[am,fa],100,1,0);po(s(36)-.07,360,.32);sw(s(37)-.05,.34);po(s(38),640,.28);wsh(s(39)-.1,.15,.35);[be(s(40)+i*.13,(1319,1568)[i%2],.08) for i in range(4)]
    X(H);pad(H,FINE-H+.2,am,.035);po(H+.03,520,.28);po(s(43)+.02,420,.26);ck(s(47)+.4,.6);be(s(47)+.46,1568,.08);finale(FINE,[do,fa],100,0)
elif D_ in('a15','a16','a17','a18'):
    if D_=='a15':
        B,C,D,E,F,G,H,I,J=[s(i)-g for i,g in((7,.12),(10,.1),(16,.12),(21,.12),(24,.1),(29,.12),(34,.1),(38,.05),(42,.13))];ch=[am,fa,do,so]
        [wood(.08+i*.085,170+25*(i%2),.12) for i in range(10)];pad(0,B+.2,am,.035);wsh(s(5)-.05,.2,.45);add(S,boom(),s(5)-.03,.35);[po(s(5)+i*.025,360+45*i,.1) for i in range(11)];[be(s(6)-.05+i*.12,880+90*i,.06) for i in range(3)]
        X(B);po(B+.04,560,.3);curva(s(7));be(s(9),1319);groove(B,G,ch,102);X(C);[po(C+.12+i*.09,420+45*i,.12) for i in range(11)]
        X(D);wsh(s(18)-.05,.1,.35);ck(s(20)+.4,.7);X(E);[po(E+.2+i*.24,520+90*i,.3) for i in range(3)]
        X(F);[wsh(F+i*.09,.08,.3) for i in range(3)];[(po(s(26)+i*.17,680-90*i,.3),wood(s(26)+i*.17,300-40*i,.16)) for i in range(3)]
        X(G);pad(G,H-G+.2,am,.04);[wood(G+.2+i*.17,420-28*i,.13) for i in range(8)]
        X(H);[be(s(35)-.05+i*.13,(1319,1568)[i%2],.09) for i in range(4)];groove(H,J,[fa,so],102,1,0);ck(s(37)+.12,.7);X(I);po(I+.04,560,.3);sw(s(41)+.12,.3,.2);be(s(41)+.3,1568,.08);comm(J,s(43)-.05,s(47),10,[do,so,am,fa],102,0)
    elif D_=='a16':
        B,C,D,E,F,G,H,I=[s(i)-g for i,g in((9,.12),(12,.08),(18,.12),(21,.12),(24,.12),(28,.12),(31,.1),(35,.13))]
        [sw(i*.165,.13,.13) for i in range(int(B/.165))];[wood(i*.165,560,.05) for i in range(int(B/.165))];groove(0,B,[am,fa],106,1,0,1,1);rise(B-.6,B,.12)
        X(B);po(B+.04,560,.3);curva(s(9));be(s(11),1319);groove(B,F,[do,so,am,fa],106,1,1,1,1);X(C);sw(s(14)-.05,.18,.2);sw(s(14)+.06,.18,.2);po(s(16)-.06,640,.32);ck(s(17)+.1,.7)
        X(D);wsh(D+.12,.14,.4);ck(s(20)+.34,.7);X(E);[(po(E+.05+i*.16,440+70*i,.28),be(E+.33+i*.16,1047+80*i,.04)) for i in range(6)]
        X(F);groove(F,H,[fa,so],106,1,1,1,1);[wood(F+i*.06,230+40*(i%2),.12) for i in range(9)];[po(s(25)+.3+i*.13,420+80*i,.3) for i in range(3)]
        X(G);ck(s(30)+.4,.7);X(H);groove(H,I,[am,fa],106,1,1,1,1);[(sw(H+.3+i*.13,.12,.1),po(H+.32+i*.13,560+60*i,.18)) for i in range(5)];comm(I,s(36)-.05,s(43),12,[do,so,am,fa],106,1)
    elif D_=='a17':
        B,C,D,E,F,G,H=[s(i)-g for i,g in((9,.12),(12,.08),(17,.12),(22,.1),(27,.12),(30,.1),(34,.14))]
        pad(0,B+.2,am,.035);[wsh(x,.16,.4) for x in(.02,1.02,s(6)+.06)];[(wood(x+.12,140,.4),add(S,boom(),x+.12,.25)) for x in(.62,1.5)];[be(s(7)+i*.14,784-100*i,.07) for i in range(2)]
        X(B);po(B+.04,560,.3);curva(s(9));be(s(11),1319);groove(B,E,[fa,do,so,am],98,1,1,1,2);X(C);[po(s(14)-.05+i*.12,460+80*i,.28) for i in range(4)]
        X(D);[(po(D+.2+i*.13,500+60*i,.18),be(D+.22+i*.13,1047+70*i,.03)) for i in range(7)];X(E);groove(E,H,[am,fa,do,so],98,1,1,1,2);[po(E+.3+i*.12,420+60*i,.24) for i in range(6)]
        X(F);po(F+.05,520,.3);sw(s(29)-.03,.35);X(G);[(sw(s(32)-.08+i*.13,.2,.16),po(s(32)+.05+i*.13,560+70*i,.16)) for i in range(4)];be(s(33),1568,.08)
        [po(H+.55+i*.1,480+60*i,.2) for i in range(3)];[po(s(40)-.1+i*.32,560+110*i,.32) for i in range(3)];comm(H,s(38)-.05,s(40),17,[do,so,am,fa],98,2)
    else:
        B,C,D,E,F,G,G2,H=[s(i)-g for i,g in((9,.12),(12,.08),(18,.12),(23,.12),(27,.12),(33,.1),(39,.12),(43,.14))]
        groove(0,s(3)-.05,[do],104,1,0,1,0);wsh(s(3)-.05,.2,.45);pad(s(3)-.05,B-s(3)+.2,am,.04);[(po(s(6)-.1+i*.2,520-60*i,.3),wood(s(6)-.1+i*.2,220,.2)) for i in range(4)]
        X(B);po(B+.04,560,.3);curva(s(9));be(s(11),1319);groove(B,E,[do,so,am,fa],104);X(C);[po(s(k)-.08,460+110*i,.34) for i,k in enumerate((14,15,17))];wsh(s(17)+.1,.18,.45);be(s(17)+.5,1568,.08)
        X(D);po(D+.05,480,.28);sw(s(20)-.1,.3);wsh(s(22)+.12,.18,.45);po(s(22)+.54,640,.34);be(s(22)+.6,1319,.08)
        X(E);groove(E,G,[fa,so],104);po(E+.05,520,.3);be(s(26)-.05,1319,.07);X(F);[(po(s(29)-.05+i*.13,560+70*i,.24),be(s(29)-.03+i*.13,1175+60*i,.03)) for i in range(5)]
        X(G);pad(G,G2-G+.2,am,.04);[wood(s(36)-.12+i*.1,260-20*i,.26) for i in range(4)];X(G2);groove(G2,H,[am,fa],104);[po(G2+.15+i*.09,420+45*i,.13) for i in range(9)];po(s(42)-.1,560,.32);be(s(42),1568,.07)
        comm(H,s(47)-.05,s(52),8,[do,so,am,fa],104,0,8)
elif D_ in('a19','a20','a21','a22','a23','a24','a25','a26'):
    N_=int(D_[1:])-19;BP=(104,108,100,106,98,110,112,96)[N_];ST=(0,1,2,1,2,0,1,2)[N_]
    IA,CM,DA,NC,VC=((4,34,(35,0),9,12),(8,40,(44,+.1),16,17),(5,33,(36,0),18,16),(7,40,(42,0),10,11),(7,37,(41,0),10,12),(7,38,(41,0),13,14),(9,36,(41,0),12,14),(7,43,(46,0),15,14))[N_];DA=s(DA[0])+DA[1]
    CUT=((7,12,15,22,25,29),(11,16,21,25,33,38),(8,14,17,21,25,31),(10,15,22,26,35),(10,14,17,23,28,35),(10,14,19,27,30,36),(12,16,19,24,27,34),(10,15,25,30,33,39))[N_]
    B=s(IA)-.12;C=s(CUT[0])-.08;Q=[s(i)-.12 for i in CUT[1:]];Z=s(CUT[-1])-.14;AC=([do,so,am,fa],[am,fa,do,so],[fa,do,so,am],[do,am,fa,so])[N_%4]
    X(B);po(B+.04,560,.3);curva(s(IA));be(s(IA+2),1319);groove(B,Z,AC,BP,1,1,1,ST);X(C)
    for q in Q[:-1]:X(q);po(q+.05,500,.24)
    P_=lambda i,f=600,g=.3:po(s(i)-.06,f,g)
    OK=lambda a:(ck(a,.6),be(a+.12,1319,.08),be(a+.22,1568,.07))
    if N_==0:
        groove(0,B,[am,fa],BP,1,0,1,0);[coinS(.05+i*.15,.04,(-1)**i*.5,1500+90*(i%5)) for i in range(int((B-.1)/.15))]
        [po(C+.3+i*.28,520+110*i,.3) for i in range(4)];wsh(s(14)-.05,.18,.4);be(s(14)+.3,1319,.08)
        a=Q[1]+.35;d=(s(21)+.1-a)/5;[(sw(a+i*d-.18,.24,.18),wood(a+i*d,420+40*i,.3)) for i in range(5)];[(wsh(s(i)-.1,.16,.35),po(s(i)+.04,460+110*j,.34)) for j,i in enumerate((22,23,24))]
        add(S,boom(),s(26)-.05,.6);[coinS(s(26)+i*.08,.05,0,1760+140*i) for i in range(5)];P_(28)
    elif N_==1:
        groove(0,B,[em,am],BP,1,0,1,1);[wood(i*.075,420+50*(i%4),.09) for i in range(int(1.35/.075))];[wood(1.5+i*.09,460+40*(i%3),.07) for i in range(9)];sw(.05,1.2,.12);sw(1.45,.8,.12)
        rise(C+.25,Q[0]-.1,.1);be(s(15),1568,.07);wsh(s(20)+.02,.18,.4);po(s(20)+.3,700,.3);[po(s(20)+.55+i*.08,520+60*i,.14) for i in range(3)];[be(s(i),f,.06) for i,f in((22,1175),(24,1319))]
        OK(s(29)+.02);po(s(30)-.02,640,.32);[po(s(35)+i*.1,480+70*i,.2) for i in range(4)];[po(s(i)-.08,460+110*j,.34) for j,i in enumerate((41,42,44))]
    elif N_==2:
        groove(0,B,[am,em],BP,1,0,1,2);[(wsh((i-1)*.3+.1,.15,.3),wood((i-1)*.3+.36,230-14*i,.34)) for i in(2,3,4)];wood(.05,240,.3);add(S,boom(),s(4)+.12,.8);wood(s(4)+.13,130,.5)
        [be(C+.1+i*.21,(1319,1568)[i%2],.08) for i in range(6)];wsh(s(16),.18,.4);be(s(16)+.32,1319,.08);[(sw(s(i)+.12,.35,.16),po(s(i)-.1,620,.28)) for i in(18,20)]
        OK(s(24)+.1);[be(s(27)-.02+i*.12,(1568,2093)[i%2],.09) for i in range(4)];po(s(27)-.06,520,.34);[po(s(33)+i*.1,480+70*i,.22) for i in range(5)]
    elif N_==3:
        groove(0,s(3)-.1,[do,so],BP,1,1,1,1);sw(.02,1.4,.14);wsh(s(3)-.14,.22,.45);pad(s(3)-.1,B-s(3)+.3,am,.045);po(s(3)+.12,360,.36);[wood(s(5)+i*.07,900+60*(i%3),.06) for i in range(12)];po(s(6)-.05,300,.4);add(S,boom(),s(6)-.03,.35)
        [po(C+.12+i*.07,420+70*i,.24) for i in range(7)];[wood(C+.5+i*.17,500+50*i,.12) for i in range(6)];[(sw(s(i)-.05,.35,.16),be(s(i)+.25,1319,.06)) for i in(18,20)]
        P_(23,640,.34);add(S,boom(),s(23),.3);P_(25,420,.34);add(S,boom(),s(25),.3);[be(s(29)-.03+i*.06,f,.07) for i,f in enumerate((784,1047,1319))];[coinS(s(31)+.36+i*.24,.08,0,1760+150*i) for i in range(4)];sw(s(38),.8,.1);P_(38)
    elif N_==4:
        groove(0,B,[em,am],BP,1,0,1,2);[add(S,nz(.28,900,2400)*np.sin(2*np.pi*170*tt(.28))**2,.05+i*.42,.05,(-1)**i*.6) for i in range(5)];po(s(3)-.1,480,.34);po(s(5)-.1,600,.34)
        wsh(s(11),.18,.4);[po(s(11)+.05+i*.05,460+110*i,.26) for i in range(3)];[po(s(12)+i*.12,640+80*i,.22) for i in range(3)];OK(s(15)+.12);ck(s(16)+.55,.6);be(s(16)+.65,1568,.07)
        [po(s(21)+i*.18,520+80*i,.3) for i in range(3)];OK(s(26)-.05);[po(s(26)+.07+i*.13,520+110*i,.3) for i in range(3)];[po(s(31)+i*.16,500+60*i,.24) for i in range(3)];add(S,boom(),s(34)-.05,.4);P_(34,700,.36);P_(37)
    elif N_==5:
        groove(0,s(3)-.05,[am,fa],BP,1,0,1,0);pad(s(3),B-s(3)+.2,am,.04);[wood(s(3)-.03+i*.03,700-70*i,.4) for i in range(5)];add(S,boom(),s(3),.5);[po(s(3)+.05+i*.05,460+80*i,.22) for i in range(6)];P_(5,380,.36)
        P_(11,560);sw(Q[0]+.3,.6,.1);[be(s(18)+.08+i*.09,(1568,2093)[i],.1) for i in range(2)];ck(s(18)+.12,.8);P_(22,640,.34);sw(s(26),.45,.18);wood(s(26)+.35,260,.4)
        [(wsh(s(i)-.1,.16,.35),po(s(i)+.04,460+110*j,.34)) for j,i in enumerate((27,28,29))];sw(s(33),.35,.16);be(s(35),1568,.08);[po(s(38)+i*.1,480+70*i,.22) for i in range(5)]
    elif N_==6:
        h=s(7)+.12;groove(0,h,[do,so],BP,1,1,1,1);[po(.25+i*.35,(520,700)[i%2],.2) for i in range(4)];rise(h-.45,h,.14);add(S,boom(),h,.9);wood(h,120,.6);[wood(h+.08+i*.07,300-25*i,.2) for i in range(5)];pad(h,B-h+.2,em,.04)
        wsh(C+.15,.15,.35);[be(s(15)-.1+i*.12,(880,1175)[i%2],.08) for i in range(3)];OK(s(18)+.4);h=s(23)-.02;sw(Q[1]+.35,.7,.12);wood(h,150,.55);add(S,boom(),h,.4);[be(h+.1+i*.13,392,.07) for i in range(2)]
        P_(25,560,.36);[be(s(25)-.05+i*.13,1175,.07) for i in range(2)];sw(s(32),.35,.16);be(s(33),1319,.09);be(s(33)+.1,1568,.09);P_(37,480,.34);P_(39,620,.34)
    else:
        groove(0,B,[am,fa],BP,1,0,1,2);[wood(.02+(i/16)**1.7*1.6,1300 if i%2 else 1000,.18) for i in range(17)];P_(6,420,.36);be(s(6),784,.07)
        sw(C+.15,.5,.16);[wood(C+.35+i*.12,900+40*i,.08) for i in range(7)];OK(s(17)+.15);sw(s(22),.35,.16);P_(24,620,.3);[po(s(28)+i*.12,520+90*i,.28) for i in range(3)];be(s(29),1568,.08)
        sw(s(32),.45,.2);P_(31,520,.3);P_(38,560,.2);[be(s(41)-.05+i*.08,1568,.05) for i in range(6)];P_(43,640,.3)
    comm(Z,s(CM)-.05,DA,NC,[do,so,am,fa],BP,ST,VC)
elif D_ in ('a27','a28','a29','a30','a31','a32','a33','a34','a35','a36'):
    # SFX: i suoni li dichiarano le scene (sfx.json)
    N_=int(D_[1:])-27;J=json.load(open(D_+'/sfx.json'));C_=J['sc']+[T_]
    BP,ST,HK,BD,FN=[(84,0,(am,fa),(fa,do,am,so),(do,fa)),(92,2,(am,em),(do,so,am,fa),(fa,do)),(80,0,(em,am),(fa,do,so,am),(do,so)),(104,1,(em,am),(am,fa,do,so),(do,so)),(100,1,(am,dm),(do,so,am,fa),(fa,do)),(102,2,(am,em),(fa,so,am,do),(do,fa)),(98,1,(do,so),(am,fa,do,so),(fa,do)),(106,1,(do,fa),(do,so,am,fa),(do,so)),(96,2,(fa,do),(fa,do,so,am),(do,so)),(100,1,(am,fa),(do,so,am,fa),(do,fa))][N_]
    sf=N_ in(0,2)
    groove(0,C_[1],list(HK),BP,1,0,1,ST);rise(C_[1]-.4,C_[1],.09);po(C_[1]+.04,560,.3);curva(C_[1]+.1)
    q=C_[-2] if N_<9 else C_[-4]
    groove(C_[1]+.02,q,list(BD),BP,1,0 if sf else 1,1,ST)
    if N_==9:pad(C_[-4],C_[-3]-C_[-4]+.1,am,.045);rise(C_[-3]-.5,C_[-3],.12);pad(C_[-3],s(105)-C_[-3],fa,.04);groove(s(105)-.02,T_-.25,[do,so,am,fa],BP,1,1,1,ST)
    for x in C_[2:-1]:X(x)
    n=0;last={}
    for k,t,v in sorted(J['ev'],key=lambda e:e[1]):
        if t<0 or t>T_-.2 or t-last.get(k,-9)<.045:continue
        last[k]=t;n+=1;p=(-.3,.3)[n%2]
        if k=='sw':sw(t,.3,.09,p)
        elif k=='wsh':wsh(t,.15,.36)
        elif k=='pop':po(t,460+90*(n%4),.28)
        elif k=='tap':ck(t,.6)
        elif k=='ok':be(t,1319,.07);be(t+.08,1760,.07);po(t,620,.2)
        elif k=='no':po(t,240,.34);wood(t,170,.4)
        elif k=='tic':wood(t,900+60*(n%3),.12)
        elif k=='nt':be(t,1568,.05);po(t,520,.22)
        elif k=='car':sw(t,.24,.16,p);wood(t+.05,380,.12)
        elif k=='bum':add(S,boom(),t,.75);wood(t,140,.4)
        elif k=='be':be(t,1175,.08);be(t+.12,1568,.07)
        elif k=='in':rise(t,t+1.5,.07)
        elif k=='out':x=tt(1.5);add(S,nz(1.5,400,4000)*np.sin(np.pi*np.minimum(1,(1-x/1.5)))**1*(1-x/1.5),t,.06)
        elif k=='su':[be(t+i*.05,(784,988,1175,1568)[i]*(1+.12*int(v)),.05) for i in range(3)]
    if N_<9:
        IA,DA,NC,VC=[(45,48,9,14),(45,48,7,14),(46,52,7,9),(50,53,14,15),(44,47,13,15),(35,38,10,13),(49,56,13,16),(49,53,5,9),(53,57,6,12)][N_]
        comm(C_[-2],s(IA)-.05,s(DA),NC,[do,so,am,fa],BP,ST,VC)
elif D_=='a7':
    B,C,D,D2,E,F=s(5)-.15,s(6)-.15,s(13)-.15,s(15)-.12,s(18)-.15,s(23)-.12
    groove(0,B,[am,fa],96,1,0,1,2);be(.02,1319,.09)
    for i in range(9):wsh(.3+i*.17,.1,.35);coinS(.3+i*.17,.03,(-1)**i*.5,1760+90*i)
    X(B);po(B+.04,560,.3);po(B+.2,760,.24);curva(s(5));groove(B,D,[fa,do,so,am],96,1,1,1,2);sw(s(5)+.75,.6)
    po(C+.04,460,.3);po(C+.14,600,.2)
    for i,k in enumerate((9,10,11,12)):sw(s(k)-.38,.45,.13,(-1)**i*.3);po(s(k)-.04,520+90*i,.34);coinS(s(k)+.16,.045,0,1760+120*i);wsh(s(k)-.15,.1,.35)
    wsh(D-.55,.18,.5);pad(D,D2-D+.2,am,.04);po(s(13),400,.32);po(s(14),620,.26);add(S,boom(),s(14)-.03,.35)
    X(D2);groove(D2,F,[fa,so,do],96,1,1,1,2);po(D2+.07,520,.28);sw(s(17)+.02,.35,.17)
    X(E);po(E+.04,480,.32);sw(s(19)-.1,.45);[(coinS(s(19)+.25+i*.2,.07,0,1568+190*i),wood(s(19)+.25+i*.2,220,.22)) for i in range(3)];po(s(20)-.06,640,.28);be(s(22),1319,.08)
    for i,k in enumerate((23,26,27)):add(S,boom(),s(k)-.03,.24);po(s(k)-.03,380+60*i,.3)
    pad(F,FINE-F+.2,am,.035);[wsh(s(27)+i*.1,.1,.35) for i in range(4)];finale(FINE,[fa,do],96,2)
else:
    B,C,C2,D,D2,E,F=s(5)-.15,s(7)-.15,s(11)-.12,s(14)-.15,s(17)-.12,s(19)-.15,s(25)-.12
    for i in range(int(B/.0834)):po(i*.0834,300+35*(i%4),.075)
    [wood(i*.25,(620,470)[i%2],.2) for i in range(9)];groove(0,B,[em,am],104,1,0,1,1);rise(B-.6,B,.12)
    X(B);pad(B,s(6)-B,do,.03);[po(s(6)-.2+i*.035,440+30*i,.12) for i in range(12)];be(s(6)+.25,1319,.08);groove(s(6)-.05,E,[do,so,am,fa],104,1,1,1,1)
    X(C);[(wsh(s(8)-.1+i*.17,.09,.3),po(s(8)+.1+i*.17,460+60*i,.24)) for i in range(4)];po(s(10)+.38,560,.24);ck(s(13)+.05,.6);be(s(13)+.14,1319,.08)
    X(D);[(sw(s(k)-.42,.46),po(s(k)-.04,540+110*i,.32),be(s(k),(784,880,1047)[i],.045)) for i,k in enumerate((14,15,16))];[wsh(s(k)-.2,.12,.4) for k in(15,16)];X(D2);po(D2+.05,520,.32)
    X(E);pad(E,F-E+.2,am,.045);[po(E-.05+i*.1,400+60*i,.18) for i in range(3)];po(s(21)-.03,500,.3);[be(s(23)+i*.11,f,.08) for i,f in enumerate((784,988,1175,1568))];sw(s(24)+.12,.35)
    for i,k in enumerate((25,27,28)):add(S,boom(),s(k)-.03,.24);po(s(k)-.03,380+60*i,.3)
    [po(s(27)-.03+i*.13,620+90*i,.24) for i in range(4)];pad(F,FINE-F+.2,am,.035);finale(FINE,[do,so],104,1)
finish(D_+'/voce.wav',D_+'/mix.wav')
