import subprocess,numpy as np,json,wave,os
SR=44100;DUR=30
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
E=rd('r3/enea.mp3')
EW=[("Quanto",0,.32),("bene",.36,.56),("stai",.64,.8),("mangiando?",.88,1.52),("Da",1.68,1.84),("zero",1.92,2.08),("a",2.16,2.32),("cento!",2.48,2.8),("Dai,",3.12,3.52),("un",3.56,3.6),("numero.",3.68,4.08),("Ce",4.32,4.4),("l'hai?",4.48,4.96),("918",5.2,6.16),("calorie.",6.24,6.88),("E",7.04,7.12),("il",7.2,7.24),("voto?",7.28,7.8),("Ahia.",8,8.56),("E",8.88,8.96),("cosa",9.04,9.28),("miglioro?",9.32,9.84),("Una",10.16,10.32),("foto",10.4,10.64),("a",10.68,10.72),("pasto,",10.8,11.44),("e",11.48,11.52),("lei",11.6,11.76),("ti",11.84,11.92),("segue.",12,12.64),("E",12.68,12.72),("il",12.8,12.88),("tuo",12.96,13.04),("numero,",13.2,13.52),("qual",13.6,13.68),("era?",13.8,14.12),("Link",14.32,14.56),("in",14.64,14.72),("bio.",14.84,15.28)]
# Theia: tempi provvisori finche' manca r3/theia.mp3 (poi mettere in TW i tempi veri, come per Enea)
O=np.zeros(int(SR*DUR));W=[]
def e(a,b,p):
    s=E[int(a*SR):int(b*SR)].copy();f=int(.012*SR);s[:f]*=np.linspace(0,1,f);s[-f:]*=np.linspace(1,0,f);i=int(p*SR);O[i:i+len(s)]+=s
    return [dict(t=w,s=round(x-a+p,3),e=round(y-a+p,3)) for w,x,y in EW if a-.001<=x<b]
def t(txt,p,d):
    ws=txt.split();n=[len(w)+1.5 for w in ws];c=0;r=[]
    for w,k in zip(ws,n): r.append(dict(t=w,s=round(p+c/sum(n)*d,3),e=round(p+(c+k-1)/sum(n)*d,3),th=1));c+=k
    return r
# gancio senza pause: domanda, poi subito «Dai, un numero.» (tolti «Da zero a cento» e «Ce l'hai?»)
hid=lambda ws,p:[dict(t=w,s=p,e=p,hid=1) for w in ws]
W+=e(0,1.46,0)+hid(['Da','zero','a','cento!'],1.6)+e(3.09,3.45,1.6)+e(3.54,4.09,2.02)+hid(['Ce',"l'hai?"],2.6)
W+=t('Fammi vedere il piatto!',2.95,1.2)+t('Hamburger e patatine.',4.9,1.3)+e(5.12,6.98,6.6)+t('Trenta grammi di proteine.',8.75,1.4)+t('Però, tanto sale.',10.35,1.1)+e(7.04,7.92,11.75)+t('Trentacinque su cento.',13.0,1.2)+e(7.96,8.76,14.45)+t('Nessun dramma!',19.3,.9)+t('Stasera si compensa.',20.7,1.2)+e(10.15,12.655,22.2)+e(12.68,14.24,24.85)
fine=e(14.28,15.2,27.6);mig=e(8.88,10.0,15.4);W+=fine+mig
w=wave.open('r3/voce.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((O/np.abs(O).max()*.9*32767).astype('<i2').tobytes())
json.dump(W,open('r3/w.json','w'));open('r3/words.js','w').write('const W='+json.dumps(W,ensure_ascii=False));print(len(W),[W[i]['t'] for i in(13,20,29,32,35,36,41,49,55,58)])
