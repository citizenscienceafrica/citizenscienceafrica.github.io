# Original loop: 82 bpm, D minor, 36 bars. Everything is synthesised here; no samples.
import numpy as np, wave, sys
sr=32000; bpm=82; beat=60/bpm; bars=36; beat=825*4096/sr/144; N=int(round(bars*4*beat*sr/4096))*4096; rng=np.random.default_rng(16)
f0=lambda m:440*2**((m-69)/12)
bus={k:np.zeros((N,2)) for k in('drum','kick','bass','keys','pad','lead','clav')}
def put(b,x,t,g=1.,pan=0.):
    i=int(t*sr)%N; idx=(i+np.arange(len(x)))%N
    bus[b][idx,0]+=x*g*np.sqrt((1-pan)/2)*1.414; bus[b][idx,1]+=x*g*np.sqrt((1+pan)/2)*1.414
F=np.fft.rfftfreq(N,1/sr)
def filt(x,h): return np.fft.irfft(np.fft.rfft(x,axis=0)*h[:,None],N,axis=0)
lp=lambda fc,o=2:1/np.sqrt(1+(F/fc)**(2*o)); hp=lambda fc,o=2:1-0 if fc<=0 else 1/np.sqrt(1+(fc/np.maximum(F,1e-3))**(2*o))
def nfilt(x,lo,hi):
    q=np.fft.rfftfreq(len(x),1/sr); return np.fft.irfft(np.fft.rfft(x)/np.sqrt(1+(lo/np.maximum(q,1))**6)/np.sqrt(1+(q/hi)**6),len(x))
T=lambda d:np.arange(int(d*sr))/sr
def fade(x,a=.003,r=.012):
    n,m=int(a*sr),int(r*sr); x=x.copy(); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); return x
# drums
t=T(.5); kick=np.tanh(2.2*np.sin(2*np.pi*(46*t+ (105/26)*(1-np.exp(-26*t))))*np.exp(-6.5*t)); kick[:200]+=rng.normal(0,.25,200)*np.linspace(1,0,200); kick=fade(kick,.0005,.05)
def snare(v):
    t=T(.32); x=nfilt(rng.normal(0,1,len(t)),900,7500)*np.exp(-15*t)*.9+(np.sin(2*np.pi*188*t)+.6*np.sin(2*np.pi*331*t))*np.exp(-24*t)*.75; return fade(np.tanh(1.6*x)*v,.0005,.05)
def hat(v,d): t=T(.03+d*1.6); return fade(nfilt(rng.normal(0,1,len(t)),6200,12000)*np.exp(-t/d*1.6)*v,.0005,.01)
rim=lambda v:(lambda t:fade((np.sin(2*np.pi*1720*t)+np.sin(2*np.pi*790*t))*np.exp(-75*t)*v,.0004,.01))(T(.09))
sw=lambda s:(s//2*2+ (0 if s%2==0 else 1.19))*beat/4   # swung sixteenths
K=[{0:1,7:.7,10:.95},{0:1,3:.55,10:.95,13:.6}]
S=[{4:1,12:1,9:.16,15:.2},{4:1,12:1,7:.18,11:.13,14:.25}]
section=lambda b:'intro' if b<4 else 'A' if b<12 else 'B' if b<20 else 'break' if b<24 else 'C'
for b in range(bars):
    o=b*4*beat; s=section(b); hum=lambda:rng.normal(0,.0035)
    full=s in'ABC'
    if full or (s=='intro' and b>=2):
        k=K[b%2]
        for st,v in k.items():
            if full or st==0: put('kick',kick,o+sw(st)+abs(hum()),v*.95)
    if full:
        for st,v in S[b%2].items(): put('drum',snare(v),o+sw(st)+.011+abs(hum()),.62,.05)
        if b in(11,19,35):
            for st,v in{13:.4,14:.6,15:.85}.items(): put('drum',snare(v),o+sw(st),.5,.15)
    if s=='break':
        for st in(4,12): put('drum',rim(.8),o+sw(st),.35,-.2)
    if full or b>=2:
        for st in range(16):
            if s=='break' and st%4!=2: continue
            v=(.9 if st%4==2 else .5 if st%2==0 else .28)*rng.uniform(.8,1.1)
            put('drum',hat(v,.11 if st==14 and b%2 else .028),o+sw(st)+hum(),.2,.28)
# harmony, two bars each: Dm9, Bbmaj7#11, Gm9, A7b9
CH=[[53,57,60,64],[53,57,58,64],[53,57,58,62],[52,55,58,61]]; RT=[38,34,31,33]
def ep(m,d,v):
    t=T(d); w=2*np.pi*f0(m)*t; x=np.sin(w+1.5*v*np.exp(-3.2*t)*np.sin(w)+.32*v*np.exp(-22*t)*np.sin(14*w))*np.exp(-1.15*t); return fade(x*v,.004,.12)
for b in range(bars):
    c=CH[b//2%4]; o=b*4*beat
    hits=[(0,2.6,.8),(7,1.0,.45)] if b%2==0 else [(2,1.6,.55),(10,1.7,.6)]
    if section(b)=='break': hits=[(0,4.2,.7)] if b%2==0 else [(8,2.,.4)]
    for st,d,v in hits:
        for i,m in enumerate(c): put('keys',ep(m,d*beat*.95,v),o+sw(st)+i*.011,.16,(-.35,.3,-.1,.4)[i])
# bass: harmonics close faster than the fundamental
def bass(m,d,v,slide=0):
    t=T(d); f=f0(m)*2**(slide*np.exp(-t*22)/12); ph=2*np.pi*np.cumsum(f)/sr; x=np.zeros(len(t))
    for k in range(1,15): x+=np.sin(k*ph)/k**1.05*np.exp(-t*(1.1+.75*k))*(1 if k>1 else 1.25)
    return fade(np.tanh(1.9*x)*v,.005,.03)
R=[[(0,1.3,0,1,0),(3,.4,0,.6,0),(6,.7,12,.75,-2),(8,.6,10,.7,0),(10,1.0,0,.95,0),(14,.5,7,.7,0)],
   [(0,1.1,0,1,0),(5,.4,0,.55,0),(7,.6,3,.75,-1),(10,.8,0,.9,0),(12,.45,7,.7,0),(14,.5,10,.75,-2)]]
for b in range(bars):
    s=section(b); r=RT[b//2%4]+0; o=b*4*beat
    if s=='intro' and b<2: continue
    pat=[(0,3.4,0,.9,0)] if s in('intro','break') else R[b%2]
    for st,d,iv,v,sl in pat:
        if b//2%4==1 and iv==3: iv=4
        if b//2%4==3 and iv==3: iv=4
        if b//2%4==1 and iv==10: iv=9
        put('bass',bass(r+iv if r+iv<48 else r+iv-12,d*beat*.92,v,sl),o+sw(st)+.006,.5)
# low, slow strings
for b in range(0,bars,2):
    if section(b)=='A' and b<8: continue
    d=8*beat+.9; t=T(d); env=np.minimum(1,t/1.3)*np.minimum(1,(d-t)/1.1)
    for i,m in enumerate([RT[b//2%4]+12]+CH[b//2%4][1:]):
        for dt,pan in((-.07,-.7),(.06,.7)):
            w=2*np.pi*f0(m+dt)*t+rng.uniform(0,6)+.02*np.sin(2*np.pi*4.3*t+i); x=sum(np.sin(k*w)/k*np.exp(-k*.34) for k in range(1,9)); put('pad',x*env,b*4*beat-.4,.055,pan)
# lead: a wavering, theremin-like voice, written for this piece
def voice(notes,o):
    L=int(sum(d for _,d in notes)*beat*sr); f=np.zeros(L); a=np.zeros(L); i=0
    for m,d in notes:
        n=int(d*beat*sr); n=min(n,L-i)
        if m: f[i:i+n]=m; a[i:i+n]=np.minimum(1,np.arange(n)/sr/.05)*np.minimum(1,(n-np.arange(n))/sr/.11)
        else: f[i:i+n]=f[i-1] if i else notes[1][0]
        i+=n
    k=np.exp(-np.arange(int(.18*sr))/(.035*sr)); k/=k.sum(); f=np.convolve(np.r_[np.full(len(k),f[0]),f],k)[len(k):len(k)+L]
    t=np.arange(L)/sr; f=f+.2*np.sin(2*np.pi*5.1*t)*np.minimum(1,a); ph=2*np.pi*np.cumsum(f0(f))/sr
    put('lead',fade((np.sin(ph)+.22*np.sin(2*ph)+.1*np.sin(3*ph))*a),o*4*beat,.15,-.12)
P1=[(0,1),(69,1.5),(72,.5),(71,1),(67,2.5),(65,1.5),(0,8)]; P2=[(0,1),(70,1.5),(69,.5),(65,1),(64,3),(61,1),(0,8)]
voice(P2,14);voice(P1,16);voice(P1,24);voice(P2,30);voice(P1,32);voice([(0,2),(62,3),(65,1),(64,4),(0,6)],20)
# muted funk stabs with a quick wah
def clav(m,v):
    t=T(.17); w=2*np.pi*f0(m)*t; x=np.zeros(len(t)); fc=500+2300*np.exp(-((t-.035)/.035)**2)
    for k in range(1,22): fk=k*f0(m); x+=np.sin(k*w)*np.sin(k*.9)/k**.6*np.exp(-((fk-fc)/650)**2)
    return fade(x*np.exp(-13*t)*v,.002,.03)
for b in range(bars):
    if section(b)=='C' or 8<=b<12 or 16<=b<20:
        c=CH[b//2%4]
        for st,i,v in[(2,1,.8),(3,2,.45),(6,3,.9),(9,1,.5),(11,2,.85),(14,3,.6)]:
            put('clav',clav(c[i],v),b*4*beat+sw(st)+rng.normal(0,.003),.2,.45); put('clav',clav(c[i-1],v),b*4*beat+sw(st)+.004,.13,.45)
# space: all effects are circular, so the loop has no seam
def rev(x,sec,lo,hi,seed):
    r=np.random.default_rng(seed); n=int(sec*2.2*sr); ir=np.zeros((N,2)); ir[:n]=r.normal(0,1,(n,2))*np.exp(-np.arange(n)/sr/sec*6.9)[:,None]; ir[:int(.012*sr)]=0
    H=np.fft.rfft(ir,axis=0)*(lp(hi)*hp(lo))[:,None]; H/=np.sqrt((np.fft.irfft(H,N,axis=0)**2).sum(0)); return np.fft.irfft(np.fft.rfft(x,axis=0)*H,N,axis=0)
def dub(x,d,fb,n=6):
    y=np.zeros_like(x); z=x
    for i in range(n): z=filt(np.roll(z[:,::-1],int(d*sr),axis=0),lp(1900)*hp(260))*fb; y+=z
    return y
tt=np.arange(N)/sr; tr=np.sin(2*np.pi*round(4.2*N/sr)/(N/sr)*tt)
b=bus; b['keys']*=np.c_[1+.28*tr,1-.28*tr]; keys=np.tanh(filt(b['keys'],lp(2600)*hp(140))*1.8)/1.5
drum=filt(np.tanh(b['drum']*1.5),lp(9000,1)); kk=filt(b['kick'],lp(5000)); bs=filt(b['bass'],lp(1500,1)*hp(34))
lead=filt(b['lead'],lp(3200)*hp(300)); cl=filt(b['clav'],hp(260)); pad=filt(b['pad'],lp(1100)*hp(110))
env=np.abs(b['kick']).max(1); w=np.exp(-np.arange(N)/(.11*sr)); env=np.fft.irfft(np.fft.rfft(env)*np.fft.rfft(w),N); duck=(1-.42*np.clip(env/env.max(),0,1))[:,None]
cr=np.zeros((N,2)); n=int(N/sr*13); cr[rng.integers(0,N,n),rng.integers(0,2,n)]=rng.exponential(.35,n)*rng.choice([-1,1],n); cr=filt(cr,lp(5200)*hp(900))*1.1+filt(rng.normal(0,1,(N,2)),lp(4200)*hp(500))*.0035
# overtones of the bass between 130 and 900 Hz, so small speakers carry the line too
grit=filt(np.tanh(b['bass']*2.6),lp(900)*hp(130,3))
OLD=bs*.8*.92*duck; bs=bs*1.2+grit*.62
kk*=.8; drum*=1.6; keys*=1.35; pad*=1.1; lead*=1.25; cl*=5; cr*=2.4
mix=kk*.95+drum*.8+rev(drum,.9,300,5200,1)*.16+bs*.92*duck+(keys*.95+pad*1.15)*duck+rev(keys,2.4,250,3400,2)*.3+lead*.95+dub(lead,beat*.75,.5)*.75+rev(lead,3.2,300,3600,3)*.45+cl*.8+dub(cl,beat*.75,.42)*.5+rev(pad,3,200,2600,4)*.35+cr
mix=filt(mix,hp(30)*(1+.7*np.exp(-((np.log2(np.maximum(F,1)/2600))/1.1)**2))); mix/=np.sqrt((mix**2).mean()); mix=np.tanh(mix*.21)/1.02; mix*=.84/np.abs(mix).max()
hi=lambda x:np.sqrt((filt(x,hp(150,4))**2).mean()); al=lambda x:np.sqrt((x**2).mean())
NEW=bs*.92*duck
print('bass gain dB: full',20*np.log10(al(NEW)/al(OLD)),'above 150 Hz',20*np.log10(hi(NEW)/hi(OLD)))
print('loop s',N/sr,'rms dB',20*np.log10(np.sqrt((mix**2).mean())),'seam',np.abs(mix[0]-mix[-1]).max(),'typ step',np.abs(np.diff(mix,axis=0)).max())
for k,v in dict(kick=kk*.95,drum=drum*.8,bass=bs*.92,keys=keys,pad=pad*1.15,lead=lead,clav=cl*.8,noise=cr).items(): print(k,round(20*np.log10(np.sqrt((v**2).mean())/np.sqrt(((kk*.95)**2).mean())),1))
P=(np.abs(np.fft.rfft(mix.mean(1)))**2); E=[30,60,120,250,500,1000,2000,4000,8000,15900]
print('bands dB',[(a,round(10*np.log10(P[(F>=a)&(F<z)].sum()/P.sum()),1)) for a,z in zip(E,E[1:])])
pre=int(.5*sr); out=np.r_[mix[-pre:],mix,mix[:pre]]
with wave.open('loop.wav','wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes((out*32767).astype('<i2').tobytes())
print('LOOP',N/sr)
