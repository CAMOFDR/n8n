# Synthesizes an original documentary-style score + SFX (no samples).
import numpy as np, wave
SR=44100; DUR=36.0; N=int(SR*DUR); t=np.arange(N)/SR
rng=np.random.default_rng(7)
out=np.zeros(N)
def env(a,d,length):
    e=np.ones(length); a=int(a*SR); d=int(d*SR)
    e[:a]=np.linspace(0,1,a); e[-d:]*=np.linspace(1,0,d); return e
# pad chords (A minor -> F -> C -> G), 9s each... 4 chords cycle every 2.25s*4
chords=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,207.7,246.9]]
seg=4.5
for k in range(int(DUR/seg)):
    s=int(k*seg*SR); L=int(seg*SR); tt=np.arange(L)/SR
    sig=sum(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*f*2.003*tt) for f in chords[k%4])
    out[s:s+L]+=0.05*sig*env(0.8,0.8,L)
# pulse: kick every 0.5s from 2s
BPM=120
for b in np.arange(2.0,DUR-1.5,60/BPM):
    s=int(b*SR); L=int(0.35*SR); tt=np.arange(L)/SR
    f=50+80*np.exp(-tt*30)
    out[s:s+L]+=0.35*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9)
# hi-hat / ticking (typewriter-ish clicks) on off-beats
for b in np.arange(2.25,DUR-1.5,60/BPM):
    s=int(b*SR); L=int(0.05*SR)
    out[s:s+L]+=0.05*rng.standard_normal(L)*np.exp(-np.arange(L)/SR*90)
# whooshes at scene cuts (paper swipes)
for c in [6,12,18,24,30]:
    s=int((c-0.35)*SR); L=int(0.7*SR); n=rng.standard_normal(L)
    n=np.convolve(n,np.ones(8)/8,'same')
    out[s:s+L]+=0.25*n*np.sin(np.linspace(0,np.pi,L))**2
# liftoff rumble 0.6s-6s
s=int(0.6*SR); L=int(5.6*SR); n=rng.standard_normal(L)
for _ in range(3): n=np.convolve(n,np.ones(40)/40,'same')
out[s:s+L]+=1.2*n*env(0.8,2.0,L)
# ending swell + fade
out*=np.clip((DUR-t)/2.0,0,1)
out/=np.max(np.abs(out))*1.1
st=np.stack([out,np.roll(out,90)],1)
with wave.open('public/score.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
