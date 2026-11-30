# Original synthesized zombie-world sounds (numpy only). Output: android/assets/sfx/z_*.mp3
import numpy as np, subprocess, os, wave
SR=22050; rng=np.random.default_rng(7)
OUT='/home/sandbox/game/android/assets/sfx'; TMP='/tmp/zs'
t=lambda d: np.arange(int(SR*d))/SR
def env(n,a=0.01,r=0.2):
    e=np.ones(n); na=max(1,int(a*SR)); nr=max(1,int(r*SR)); e[:na]=np.linspace(0,1,na); e[-nr:]=np.linspace(1,0,nr)[:len(e[-nr:])]; return e
def expd(d,k): return np.exp(-t(d)*k)
def noise(d): return rng.standard_normal(int(SR*d))
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0
    # simple one-pole via cumulative (vectorised approx using scipy-free loop in chunks)
    for i in range(len(x)): s=a*s+(1-a)*x[i]; y[i]=s
    return y
def hp(x,fc): return x-lp(x,fc)
def bp(x,fl,fh): return lp(hp(x,fl),fh)
def mix(*xs):
    n=max(len(x) for x in xs); o=np.zeros(n)
    for x in xs: o[:len(x)]+=x
    return o
def at(x,off,n=None):
    o=np.zeros(int(SR*off)+len(x)); o[int(SR*off):]=x; return o
def tone(f,d,wave='sin'):
    ph=2*np.pi*np.cumsum(np.broadcast_to(f,(int(SR*d),)))/SR
    return np.sin(ph) if wave=='sin' else (2*((ph/(2*np.pi))%1)-1)
def formant(x,fs):  # crude vowel formants
    return sum(bp(x,f*0.85,f*1.15)*g for f,g in fs)
def groan(f0=95,d=1.8,seed=0,vow=((600,1),(1000,.6),(2400,.2)),vib=5,gl=0.5):
    n=int(SR*d); tt=t(d)
    f=f0*(1+0.12*np.sin(2*np.pi*vib*tt+seed))*np.linspace(1.15,1-gl*0.3,n)
    src=tone(f,d,'saw')*0.6+noise(d)*0.25
    y=formant(src,vow)
    am=env(n,0.25,0.5)*(0.7+0.3*np.sin(2*np.pi*2.3*tt+seed))
    return y*am
def shot(d=0.5,body=140,crack=1.0):
    n=noise(d); c=hp(n,1500)*expd(d,40)*crack; b=tone(body*(1-0.5*t(d)/d),d)*expd(d,14)*0.9
    tail=lp(n,900)*expd(d,9)*0.5
    return c+b+tail
def thump(f=60,d=0.3,k=18): return tone(f*np.exp(-t(d)*6),d)*expd(d,k)
def click(f=1800,d=0.05): return tone(f,d)*expd(d,90)
def norm(x,pk=0.8):
    m=np.max(np.abs(x))+1e-9; return x/m*pk
def save(name,x,pk=0.8):
    x=norm(x,pk); x[:64]*=np.linspace(0,1,64); x[-200:]*=np.linspace(1,0,200)
    p=f'{TMP}/{name}.wav'
    w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-b:a','48k',f'{OUT}/z_{name}.mp3'],check=True)
S={}
# ---- ambient ----
S['groan1']=groan(90,2.0,0)
S['groan2']=groan(110,1.6,1,((500,1),(900,.7),(2200,.2)),6)
S['groan3']=groan(75,2.4,2,((700,1),(1100,.5),(2500,.2)),4)
S['moan_far']=lp(groan(130,2.6,3),1400)*0.7
S['wail']=groan(300,2.0,4,((900,1),(1800,.6),(3000,.3)),7,gl=1.5)
S['growl']=lp(tone(55+8*np.sin(2*np.pi*28*t(1.2)),1.2,'saw')*0.7+noise(1.2)*0.5,1200)*env(int(SR*1.2),0.1,0.4)
S['snarl']=bp(noise(0.9),300,2500)*(0.6+0.4*np.sin(2*np.pi*35*t(0.9)))*env(int(SR*0.9),0.05,0.3)
S['scratch']=bp(noise(1.4),1500,5000)*(np.abs(np.sin(2*np.pi*4*t(1.4)))**2)*env(int(SR*1.4),0.1,0.3)
S['gun_far1']=lp(shot(0.9),2500)*0.6
S['gun_far2']=lp(mix(shot(0.7),at(shot(0.7)*0.7,0.35)),2200)*0.6
S['burst']=mix(*[at(shot(0.35,150+i*5),i*0.11) for i in range(5)])
S['shotgun']=mix(shot(0.9,90,1.3),lp(noise(0.9),500)*expd(0.9,6)*0.6)
S['boom_far']=mix(lp(noise(2.2),260)*expd(2.2,2.2),thump(40,2.0,2))
S['glass']=mix(*[at(hp(noise(0.25),3000)*expd(0.25,25)*(0.5+rng.random()*0.5),0.04*i+rng.random()*0.03) for i in range(14)])
S['door_bang']=mix(thump(70,0.4,10),lp(noise(0.4),700)*expd(0.4,18)*0.8,at(thump(60,0.3,12)*0.7,0.35))
S['wind']=bp(noise(3.0),150,700)*(0.5+0.5*np.sin(2*np.pi*0.4*t(3.0)))*env(int(SR*3),0.8,1.0)
S['heli']=bp(noise(3.0),80,600)*(0.5+0.5*np.sin(2*np.pi*13*t(3.0)))*np.sin(np.pi*t(3.0)/3.0)
S['siren']=tone(600+300*np.sin(2*np.pi*0.5*t(3.5)),3.5)*0.5*np.sin(np.pi*t(3.5)/3.5)
S['heart']=mix(thump(55,0.3,14),at(thump(50,0.3,16)*0.8,0.28),at(thump(55,0.3,14),1.0),at(thump(50,0.3,16)*0.8,1.28))
S['radio']=mix(bp(noise(1.6),800,3500)*0.4*(np.random.default_rng(3).random(int(SR*1.6))>0.3), at(tone(1000,0.12)*0.5,0.9))

# ---- sea ambient ----
S['wave']=lp(noise(3.2),700)*(np.sin(np.pi*t(3.2)/3.2)**2)*0.9
S['wave2']=bp(noise(2.4),200,1500)*(np.sin(np.pi*t(2.4)/2.4)**2)
S['gull']=mix(*[at(tone(1500+500*np.sin(2*np.pi*3*t(0.4))+(-1)**k*200*t(0.4)*3,0.4)*expd(0.4,5)*0.5,0.45*k) for k in range(3)])
S['creak']=tone(120+60*np.sin(2*np.pi*2*t(1.4))+30*np.sin(2*np.pi*9*t(1.4)),1.4,'saw')*0.3*env(int(SR*1.4),0.2,0.5)*(0.5+0.5*np.sin(2*np.pi*7*t(1.4)))
S['thunder']=mix(lp(noise(3.0),300)*expd(3.0,1.1)*(0.6+0.4*np.sin(2*np.pi*5*t(3.0))),thump(35,2.5,1.5))
S['splash']=mix(hp(noise(0.5),800)*expd(0.5,9),lp(noise(0.6),600)*expd(0.6,6))
S['bell']=mix(*[tone(f,2.2)*expd(2.2,2.2)*a for f,a in ((520,1),(1040,.5),(1560,.3),(1330,.3))])
S['whale']=lp(tone(90+50*np.sin(np.pi*t(3.0)/3.0)*np.sin(2*np.pi*0.7*t(3.0)),3.0),400)*env(int(SR*3),0.8,1.0)
S['rope']=bp(noise(0.9),500,2500)*(np.abs(np.sin(2*np.pi*5*t(0.9)))**1.5)*env(int(SR*0.9),.05,.3)
S['atk_storm']=mix(S['thunder'][:int(SR*2.2)],lp(noise(2.2),900)*env(int(SR*2.2),0.3,0.6)*0.7,at(thump(50,0.4,6),0.8))
S['atk_crash']=mix(thump(65,0.5,8),bp(noise(0.8),200,2500)*expd(0.8,6)*0.9,at(S['splash'],0.1),at(S['creak'][:int(SR*.8)]*0.5,0.3))
S['atk_pirate']=mix(shot(0.5,120),at(shot(0.5,130)*0.8,0.25),at(S['splash'],0.5)*0.6,at(groan(160,0.7,9,((700,1),(1300,.5)))*0.5,0.1))
# ---- attack stingers ----
S['atk_lunge']=mix(groan(150,0.9,5,((800,1),(1500,.5),(2600,.3)),9,0.2)*0.9, at(thump(70,0.3,10)*1.2,0.55), at(bp(noise(0.5),400,3000)*expd(0.5,10)*0.6,0.5))
S['atk_swarm']=mix(*[at(groan(80+rng.random()*80,1.6,i,vib=4+i),rng.random()*0.5)*0.5 for i in range(6)], *[at(thump(60,0.3,10)*0.7,0.3+i*0.33) for i in range(6)])
S['atk_bite']=mix(bp(noise(0.5),600,3500)*expd(0.5,12)*0.9, at(thump(90,0.2,25),0.0), at(groan(180,0.8,7,((700,1),(1300,.5),(2400,.3))),0.15)*0.7)
S['atk_horde']=mix(lp(noise(2.5),400)*env(int(SR*2.5),1.0,0.8)*0.6,*[at(groan(70+rng.random()*70,1.8,i+10),rng.random()*0.8)*0.4 for i in range(7)])

# ---- red moon world ----
def howl(f0=420,d=2.6,seed=0,pk=1.35):
    n=int(SR*d); tt=t(d)
    f=f0*(0.75+0.5*np.sin(np.pi*np.clip(tt/d,0,1)**0.8))*(1+0.012*np.sin(2*np.pi*5.5*tt+seed))
    y=tone(f,d)*0.6+tone(2*f,d)*0.25+tone(3*f,d)*0.1+lp(noise(d),2500)*0.05
    return y*env(n,0.35,0.8)
S['rm_howl1']=howl(380,2.8,0)
S['rm_howl2']=howl(470,2.3,1)
S['rm_howl_far']=lp(mix(howl(350,3.0,2),at(howl(430,2.4,3)*0.7,0.9)),1100)*0.6
S['rm_owl']=mix(*[at(lp(tone(420+20*k,0.35),900)*expd(0.35,7)*0.7,0.55*k) for k in range(2)], at(lp(tone(380,0.5),800)*expd(0.5,5),1.3))
S['rm_wind']=bp(noise(3.2),200,1200)*(0.5+0.5*np.sin(2*np.pi*0.35*t(3.2)+1))*env(int(SR*3.2),0.9,1.0)
S['rm_bell']=mix(*[tone(f,3.0)*expd(3.0,1.6)*a for f,a in ((196,1),(392,.5),(588,.3),(310,.3))])
S['rm_steps']=mix(*[at(mix(lp(noise(0.1),400)*expd(0.1,30),thump(90,0.08,40)*0.5),0.34*k+(0.05 if k%2 else 0)) for k in range(9)])*0.9
S['rm_whisper']=mix(*[at(bp(noise(0.5),1800+300*k,5000)*(0.5+0.5*np.sin(2*np.pi*(6+k)*t(0.5)))*env(int(SR*.5),.1,.2),0.45*k) for k in range(5)])*0.6
S['rm_hum']=(tone(55,3.5)*0.6+tone(110.5,3.5)*0.4+tone(82,3.5)*0.3)*env(int(SR*3.5),1.0,1.2)*(0.7+0.3*np.sin(2*np.pi*0.6*t(3.5)))
S['rm_heart']=mix(thump(50,0.35,12),at(thump(45,0.35,14)*0.8,0.3),at(thump(50,0.35,12),1.1),at(thump(45,0.35,14)*0.8,1.4))
S['rm_growl']=lp(tone(48+10*np.sin(2*np.pi*22*t(1.5)),1.5,'saw')*0.7+noise(1.5)*0.4,900)*env(int(SR*1.5),0.15,0.5)
S['rm_atk_lunge']=mix(S['rm_growl'][:int(SR*0.9)]*0.9,at(thump(70,0.3,10)*1.2,0.5),at(bp(noise(0.5),500,3500)*expd(0.5,10)*0.7,0.45))
S['rm_atk_howl']=mix(howl(520,1.8,4)*0.9,at(S['rm_growl'][:int(SR*1.0)]*0.7,0.8),at(thump(60,0.3,10),1.4))
S['rm_atk_whoosh']=mix(bp(noise(0.9),300,4000)*np.sin(np.pi*t(0.9)/0.9)**2*0.9,at(thump(55,0.4,9),0.5),at(tone(1400*np.exp(-t(0.3)*3),0.3)*expd(0.3,10)*0.3,0.45))
# ---- choice sounds: 16 categories x 3 variants ----
def var(i): return [0.85,1.0,1.2][i]
C={}
def cat(name,fn):
    for i in range(3): C[f'c_{name}{i}']=fn(i,var(i))
cat('gun',lambda i,v: mix(shot(0.5,130*v),at(click(2500*v,0.04),0.45),at(click(3200*v,0.04),0.58)))
cat('run',lambda i,v: mix(*[at(lp(noise(0.12),900*v)*expd(0.12,30)*(1.1 if k%2 else 0.8),k*(0.11/ v)) for k in range(8)]))
cat('door',lambda i,v: mix(tone(180*v*(1+0.4*t(0.5)),0.5,'saw')*0.25*env(int(SR*.5),.05,.2)*np.sin(2*np.pi*12*t(0.5))**2, at(thump(75*v,0.3,12),0.5)))
cat('loot',lambda i,v: mix(bp(noise(0.4),1500,6000)*(np.sin(2*np.pi*14*t(0.4))**2)*0.5, at(click(2200*v,0.08)*1.0,0.35),at(click(3300*v,0.08),0.46)))
cat('melee',lambda i,v: mix(thump(110*v,0.25,22)*1.2, bp(noise(0.25),800,4000)*expd(0.25,30), at(thump(80*v,0.25,20)*0.8,0.18)))
cat('help',lambda i,v: mix(*[tone(f*v,0.9)*expd(0.9,3)*0.4 for f in (392,494,587)]))
cat('hide',lambda i,v: mix(lp(noise(0.9),500*v)*env(int(SR*.9),.3,.5)*0.5, thump(55*v,0.25,14)*0.9, at(thump(50*v,0.25,16)*0.7,0.3)))
cat('eat',lambda i,v: mix(*[at(bp(noise(0.08),500*v,3500)*expd(0.08,40),0.12*k) for k in range(4)], at(lp(tone(150*v*(1-0.4*t(0.2)),0.2),400)*expd(0.2,10),0.6)))
cat('trade',lambda i,v: mix(tone(2400*v,0.35)*expd(0.35,12)*0.6,at(tone(3200*v,0.35)*expd(0.35,12)*0.6,0.09),at(tone(1900*v,0.35)*expd(0.35,12)*0.5,0.2)))
cat('rest',lambda i,v: tone(220*v,1.2)*0.5*expd(1.2,2.5)+tone(330*v,1.2)*0.3*expd(1.2,3))
cat('talk',lambda i,v: mix(tone(330*v,0.12)*0.5,at(tone(440*v,0.12)*0.5,0.15),at(tone(370*v,0.2)*0.5,0.3))*np.concatenate([env(int(SR*.12),.01,.05)]*0+[np.ones(1)])[0] if False else mix(tone(330*v,0.12)*0.5*env(int(SR*.12),.01,.05),at(tone(440*v,0.12)*0.5*env(int(SR*.12),.01,.05),0.15),at(tone(370*v,0.2)*0.5*env(int(SR*.2),.01,.1),0.3)))
cat('build',lambda i,v: mix(*[at(mix(thump(160*v,0.12,40),click(1200*v,0.04)),0.22*k) for k in range(3)]))
cat('fire',lambda i,v: mix(lp(noise(0.9),1800*v)*(0.5+0.5*np.sin(2*np.pi*9*t(0.9))**2)*env(int(SR*.9),.05,.5)*0.7, *[at(click(3000+rng.random()*3000,0.02),rng.random()*0.8) for _ in range(6)]))
cat('radio',lambda i,v: mix(bp(noise(0.7),800,3500)*0.3,at(tone(1200*v,0.1)*0.5,0.2),at(tone(900*v,0.1)*0.5,0.4)))
cat('bad',lambda i,v: tone(110*v*(1-0.3*t(0.6)),0.6,'saw')*0.4*env(int(SR*.6),.02,.3)+tone(117*v,0.6,'saw')*0.3*env(int(SR*.6),.02,.3))
cat('swim',lambda i,v: mix(bp(noise(0.8),300*v,1800)*(0.5+0.5*np.sin(2*np.pi*3*t(0.8)))*env(int(SR*.8),.1,.4), *[at(lp(tone(500*v+80*k,0.1),900)*expd(0.1,30)*0.5,0.15*k+0.1) for k in range(4)]))
cat('spell',lambda i,v: mix(*[at(tone(f*v,1.4)*expd(1.4,3)*0.35,0.07*k) for k,f in enumerate((880,1320,1760,2640))],hp(noise(0.9),4000)*np.sin(np.pi*t(0.9)/0.9)*0.12))
cat('howl',lambda i,v: howl(380*v,1.8,i)*0.9)
cat('vamp',lambda i,v: mix(bp(noise(0.6),300*v,3500)*np.sin(np.pi*t(0.6)/0.6)**2*0.8,at(tone(300*v*np.exp(-t(0.4)*2),0.4)*expd(0.4,6)*0.4,0.25)))
cat('toll',lambda i,v: tone(196*v,2.0)*expd(2.0,2)*0.7+tone(392*v,2.0)*expd(2.0,2.5)*0.3+tone(310*v,2.0)*expd(2.0,3)*0.2)
if __name__=='__main__':
    os.makedirs(TMP,exist_ok=True)
    for k,v in {**S,**C}.items(): save(k,v)
    print(len(S),len(C))
