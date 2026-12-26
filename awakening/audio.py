import wave, math, random, struct
from array import array
# Original sound effects: mechanical ventilation, relays, hydraulic hiss, pulse, no music.
rate=48000;r=random.Random(938);out=array('h');low=0;slow=0
for i in range(rate*10):
 t=i/rate; n=r.uniform(-1,1); low=.985*low+.015*n;slow=.9992*slow+.0008*n
 p=.045*math.sin(2*math.pi*53*t)+.024*math.sin(2*math.pi*107*t+.7*math.sin(t*1.2))+.18*low+.25*slow
 k=max(0,t-3.6);hiss=(1-math.exp(-k*9))*math.exp(-k*.9) if t>3.6 else 0
 p+=n*.105*hiss
 for at in [3.42,4.01,4.36,5.18,6.70,8.80]:
  d=t-at
  if 0<=d<.23:p+=.12*math.exp(-d*21)*(math.sin(2*math.pi*(120*d-50*d*d))+.33*n)
 if t>5.3:
  q=(t-5.3)%1.04;p+=.105*math.exp(-q*13)*math.sin(2*math.pi*46*q)
 fade=min(1,t/.35,(10-t)/.45);v=max(-1,min(1,p*fade));out.append(int(v*28000));out.append(int((v+.012*n*fade)*28000))
with wave.open('sound.wav','wb') as f:f.setparams((2,2,rate,0,'NONE','not compressed'));f.writeframes(out.tobytes())
