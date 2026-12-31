import numpy as np, subprocess, os
SR=44100; rng=np.random.default_rng(7)
hz=lambda m:440*2**((m-69)/12)
class Mix:
    def __init__(s,bpm,bars): s.b=60/bpm; s.n=int(round(bars*4*s.b*SR)); s.bus={}
    def add(s,bus,sig,beat,g=1,pan=0):
        B=s.bus.setdefault(bus,np.zeros((s.n,2))); i=(int(beat*s.b*SR)+np.arange(len(sig)))%s.n
        np.add.at(B[:,0],i,sig*g*np.cos((pan+1)*np.pi/4)); np.add.at(B[:,1],i,sig*g*np.sin((pan+1)*np.pi/4))
def env(n,a,r,sus=None):
    t=np.arange(n)/SR; e=np.minimum(1,t/a) if a else np.ones(n)
    e=e*(np.exp(-t/sus) if sus else 1); k=min(n,int(r*SR)); e[-k:]*=np.linspace(1,0,k)**1.5; return e
def saw(f,d,bright,det=0,decay=None):
    n=int(d*SR); t=np.arange(n)/SR; o=np.zeros(n)
    for D in ((-det,0,det) if det else (0,)):
        F=f*2**(D/1200); ph=rng.uniform(0,6.28) if det else 0
        for h in range(1,41):
            if h*F>15000: break
            a=1/h/(1+(h*F/bright)**2)
            o+=a*np.sin(2*np.pi*h*F*t+ph*h)*(np.exp(-t*h/decay) if decay else 1)
    return o/(3 if det else 1)
def hp(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(fc/np.maximum(f,1))**4)**.5,len(x))
def lp(x,fc):
    X=np.fft.rfft(x,axis=0); f=np.fft.rfftfreq(len(x),1/SR); g=1/(1+(f/fc)**4)**.5; return np.fft.irfft((X.T*g).T,len(x),axis=0)
def kick(d=.35,lo=48):
    t=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(lo*t+7*(1-np.exp(-t*32))/3.2*1.6))*np.exp(-t*9)*np.minimum(1,(d-t)/.03)
def hat(d,fc=7500): n=int(d*SR); return hp(rng.normal(size=n),fc)*np.exp(-np.arange(n)/SR/(d/4))*.3
def clap():
    n=int(.25*SR); t=np.arange(n)/SR; x=lp(hp(rng.normal(size=n),900),5500)
    return x*(sum(np.exp(-np.maximum(0,t-o)*140)*(t>=o) for o in(0,.011,.022))*.5+np.exp(-t*18)*.5)
def snare():
    n=int(.22*SR); t=np.arange(n)/SR; return .5*np.sin(2*np.pi*185*t)*np.exp(-t*28)+hp(rng.normal(size=n),1800)*np.exp(-t*20)*.35
def rev(x,T,mix):
    n=int(T*2*SR); t=np.arange(n)/SR; y=np.zeros_like(x)
    for c in(0,1):
        ir=np.zeros(len(x)); ir[:n]=lp(rng.normal(size=n)*np.exp(-t*3/T),5000); ir/=np.sqrt((ir**2).sum())
        y[:,c]=np.fft.irfft(np.fft.rfft(x[:,c])*np.fft.rfft(ir),len(x))
    return x+y*mix
def duck(m,beats,amt=.7):
    g=np.ones(m.n); L=int(.26*SR); c=1-amt*(1-np.linspace(0,1,L)**1.4)
    for b in beats: i=(int(b*m.b*SR)+np.arange(L))%m.n; g[i]=np.minimum(g[i],c)
    return g[:,None]
def salva(m,nome,g):
    x=sum(m.bus[k]*g.get(k,1) for k in m.bus); x/=np.abs(x).max()+1e-9; x=np.tanh(x*1.3); x*=.8/np.abs(x).max()
    p=nome+'.raw'; (x*32767).astype('<i2').tofile(p)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar','44100','-ac','2','-i',p,'-b:a','112k',nome+'.mp3'],check=True); os.remove(p)
    P=np.abs(np.fft.rfft(x.mean(1)))**2; f=np.fft.rfftfreq(len(x),1/SR); tot=P.sum()
    print(nome,'durata',m.n/SR,'rms dB',round(20*np.log10(np.sqrt((x**2).mean())),1),'bande%',[round(100*P[(f>=a)&(f<b)].sum()/tot) for a,b in((0,120),(120,500),(500,2000),(2000,6000),(6000,20000))],'salto giunta',round(float(np.abs(x[0]-x[-1]).max()),3),os.path.getsize(nome+'.mp3')//1024,'KB')

# 1. Fuoco: 128 bpm, La minore, cassa in quattro
m=Mix(128,32); CH=[(57,60,64),(53,57,60),(48,55,64),(55,59,62)]; RT=[33,29,36,31]; K=[]
for bar in range(32):
    q=bar*4; c=CH[bar//2%4]; r=RT[bar//2%4]; pieno=not 16<=bar<20
    for b in range(4):
        if pieno: m.add('k',kick(),q+b); K.append(q+b)
        if bar>=4: m.add('h',hat(.16),q+b+.5,.8,.15)
        if bar>=8:
            for s in(.25,.75): m.add('h',hat(.05),q+b+s,.4,-.25)
        if b%2 and pieno: m.add('c',clap(),q+b)
        for s in(.25,.5,.75): m.add('b',saw(hz(r),.2*m.b*1.1,420)*env(int(.2*m.b*1.1*SR),.004,.03),q+b+s)
    for p in c: m.add('p',saw(hz(p),4*m.b,1400,9)*env(int(4*m.b*SR),.03,.12),q,.5,(p-58)/12)
    if bar>=8:
        for i,s in enumerate([0,.75,1.5,2,2.75,3.5]):
            n=[c[2],c[0]+12,c[1]+12,c[2],c[0]+12,c[1]+12][i]+12; d=.28; m.add('l',saw(hz(n),d,2600,6,.9)*env(int(d*SR),.003,.06,.16),q+s,.6,.35*(-1)**i)
for k in('b','p'): m.bus[k]*=duck(m,K)
m.bus['p']=rev(m.bus['p'],1.2,.35); m.bus['l']=rev(m.bus['l'],1.4,.5)
salva(m,'fuoco',dict(k=.62,b=.5,p=.8,l=.95,c=.75,h=.7))

# 2. Vermiglio: 88 bpm, rilassata, Re dorico
m=Mix(88,20); CH=[(62,65,69,72),(55,59,65,69),(60,64,67,71),(57,60,64,67)]; RT=[38,31,36,33]
def ep(f,d):
    n=int(d*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t+1.1*np.exp(-t*5)*np.sin(2*np.pi*f*t))+.12*np.sin(2*np.pi*f*4*t)*np.exp(-t*14))*np.exp(-t*1.3)*env(n,.006,.2)
SC=[74,76,77,79,81,84]; MEL=[(0,4),(1.5,3),(2.5,1),(4,2),(5.5,1),(6,0)]
for bar in range(20):
    q=bar*4; c=CH[bar%4]; r=RT[bar%4]
    for s,g in((0,1),(1.66,.55),(2.5,.7)):
        for j,p in enumerate(c): m.add('e',ep(hz(p),1.9*m.b),q+s+.012*j,g*.5,(j-1.5)/3)
    for s,o,d in((0,0,1.3),(1.66,0,.6),(2.5,7,.8),(3.5,12,.4)):
        n=int(d*m.b*SR); t=np.arange(n)/SR; f=hz(r+o); m.add('b',(np.sin(2*np.pi*f*t)+.28*np.sin(4*np.pi*f*t))*env(n,.008,.06,.9),q+s)
    for s in(0,2.5): m.add('k',kick(.3,50),q+s)
    if bar%4==3: m.add('k',kick(.3,50),q+3.66,.7)
    for s in(1,3): m.add('s',snare(),q+s)
    for i in range(4):
        m.add('h',hat(.06,6500),q+i,.9,.2); m.add('h',hat(.05,6500),q+i+.62,.5,.2)
    if bar%4 in(0,1) and bar>=4 and bar%2==0:
        for s,k in MEL: m.add('l',ep(hz(SC[k]),1.1),q+s,.6,-.2)
m.bus['e']=rev(m.bus['e'],1.1,.3); m.bus['l']=rev(m.bus['l'],1.6,.6)
salva(m,'vermiglio',dict(k=.6,b=.36,e=.6,s=.6,h=.6,l=.75))

# 3. Nero: 140 bpm in mezzo tempo, cupa, Mi minore
m=Mix(140,32); RT=[28,28,24,26]; BL=[(76,0),(79,.75),(78,1.5),(76,2.5),(71,3)]
for bar in range(32):
    q=bar*4; r=RT[bar//2%4]
    for s in((0,1.5,2.75) if bar%2 else (0,.75,3.5)):
        d=1.1*m.b*1.4; n=int(d*SR); t=np.arange(n)/SR; f=hz(r+12)
        m.add('b',np.tanh(2.2*np.sin(2*np.pi*(f*t+2.5*(1-np.exp(-t*40))/2)))*env(n,.003,.09,.55),q+s); m.add('k',kick(.2,55),q+s,.8)
    m.add('c',clap(),q+2)
    for i in range(8):
        if bar%4==3 and i in(5,7):
            for z in range(3): m.add('h',hat(.035),q+i*.5+z/6,.6,.3-.2*z)
        else: m.add('h',hat(.05),q+i*.5,.8 if i%2==0 else .5,.1)
    if bar%2==0:
        for p in(0,7,12,15 if r!=24 else 16): m.add('p',saw(hz(r+24+p),8*m.b,900,11)*env(int(8*m.b*SR),.4,.5),q,.5,(p-8)/16)
    if bar>=8 and bar%4<2:
        for p,s in BL:
            d=1.2; t=np.arange(int(d*SR))/SR; f=hz(p); m.add('l',(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*9))*env(len(t),.003,.2,.4),q+s,.6,.25)
m.bus['p']=rev(m.bus['p'],1.8,.4); m.bus['l']=rev(m.bus['l'],2,.8)
salva(m,'nero',dict(k=.4,b=.34,c=.8,h=.65,p=.7,l=.8))
