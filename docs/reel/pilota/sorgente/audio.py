import numpy as np,subprocess,wave
SR=44100;T=29.4;N=int(SR*T);L=np.zeros((N,2));S=np.zeros((N,2));rg=np.random.default_rng(3)
tt=lambda d:np.arange(int(SR*d))/SR
def add(B,x,a,g=1,pan=0):
    i=int(a*SR)
    if i<0: x=x[-i:];i=0
    x=x[:max(0,N-i)]
    B[i:i+len(x),0]+=x*g*(1-max(0,pan));B[i:i+len(x),1]+=x*g*(1+min(0,pan))
def filt(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*((f>lo)&(f<hi)),len(x))
nz=lambda d,lo,hi:filt(rg.standard_normal(int(SR*d)),lo,hi)
def kick():t=tt(.32);return np.sin(2*np.pi*(48*t+ (150/28)*(1-np.exp(-28*t))))*np.exp(-9*t)
def hat(d=.05):return nz(d,7000,16000)*np.exp(-tt(d)*70)
def clap():return nz(.22,900,6000)*np.exp(-tt(.22)*22)
def whoosh(d=.6,up=True):
    x=nz(d,300,7000);t=tt(d)/d;return x*np.sin(np.pi*t**(1.8 if up else .6))**2
def pop(f):t=tt(.16);return np.sin(2*np.pi*(f*t+f*.35*(1-np.exp(-30*t))/30))*np.exp(-26*t)
def bell(f):t=tt(1.1);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.01*f*t)+.2*np.sin(2*np.pi*3.9*f*t))*np.exp(-4.5*t)
def boom():t=tt(1.1);return np.sin(2*np.pi*(38*t+9*(1-np.exp(-9*t))))*np.exp(-3.4*t)+.25*nz(1.1,80,2500)*np.exp(-12*t)
# musica: 112 bpm, parte piena allo stacco di 3,38 s
bt=60/112;t0=3.38;ch=[(57,60,64,69),(53,57,60,65),(48,55,60,64),(55,59,62,67)];hz=lambda m:440*2**((m-69)/12)
k=0;a=t0
while a<26:
    c=ch[(k//4)%4]
    if k%4==0:
        t=tt(bt*4+.25);p=sum(np.sin(2*np.pi*hz(m)*t*(1+d))+.3*np.sin(4*np.pi*hz(m)*t*(1-d)) for m in c for d in(-.002,.002))
        add(L,p*np.minimum(1,t/.12)*np.minimum(1,(t[-1]-t)/.25),a,.022)
    quiet=11.5<a<13.0
    if not quiet: add(L,kick(),a,.42)
    if k%2: add(L,clap(),a,.11)
    for h in(.5,.75) if not quiet else(): add(L,hat(),a+bt*h,.10,.4)
    for q in range(4):
        m=c[(q*3+k)%4]+12;t=tt(.22);add(L,np.sign(np.sin(2*np.pi*hz(m)*t))*np.exp(-16*t)*.5+np.sin(2*np.pi*hz(m)*t)*np.exp(-12*t),a+q*bt/4,.035,-.4+.27*q)
    t=tt(bt*.9);add(L,np.sin(2*np.pi*hz(c[0]-24)*t)*np.minimum(1,t/.06)*np.exp(-2*t),a+bt/2*(0 if quiet else .5),.22)
    k+=1;a+=bt
for i in range(24): add(S,pop(900 if i%2 else 700),i*.085,.05)          # numeri che girano
add(S,bell(660),2.04,.16);t=tt(1.3);add(S,nz(1.3,400,9000)*(t/1.3)**3,2.05,.16) # salita
for x in(3.38,15.42,23.26,25.98): add(S,whoosh(.7),x-.42,.3);add(S,boom(),x,.5)
for i,x in enumerate((6.64,7.28,8.12,8.72,9.2)): add(S,pop([523,587,659,784,880][i]),x-.06,.3,(-.4,.4)[i%2])
add(S,whoosh(.6),10.05,.24);add(S,boom(),10.66,.6);[add(S,bell(f),10.66+i*.05,.12) for i,f in enumerate((523,659,784,1047))]
add(S,whoosh(.5,False),11.5,.22);add(S,boom(),13.05,.7);add(S,pop(988),13.92,.3)
add(S,whoosh(.4),16.75,.2);add(S,whoosh(.4),17.65,.2)
for i in range(3): add(S,bell([880,988,1175][i]),18.76+i*.28,.12);add(S,pop(500),18.76+i*.28,.2)
add(S,boom(),19.78,.4)
for i in range(30): add(S,hat(.03),20.75+i*.045+rg.random()*.012,.16)
for i,f in enumerate((784,988,1175,1568)): add(S,bell(f),22.38+i*.07,.14)
add(S,pop(784),26.72,.25);add(S,pop(1047),27.9,.3);[add(S,bell(f),26+i*.02,.1) for i,f in enumerate((440,554,659,880))]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../voce_enea.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
V=np.zeros(N);V[:min(N,len(v))]=v[:N];V*=.8/np.abs(V).max()
e=np.convolve(np.abs(V),np.ones(8000)/8000,'same');duck=1-.55*np.minimum(1,e/.05)
mix=V[:,None]*1.0+L*duck[:,None]*.75+S*(1-.35*np.minimum(1,e/.05))[:,None]*.7
fade=np.minimum(1,(T-np.arange(N)/SR)/.5);mix=np.tanh(mix*1.05)*fade[:,None]
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix/np.abs(mix).max()*.95*32767).astype('<i2').tobytes())
print('ok',np.sqrt((V**2).mean()),np.sqrt(((L*duck[:,None]*.75)**2).mean()),np.sqrt((S**2).mean()))
