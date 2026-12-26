"""Original procedural Foley. No music, recordings, external voice or AI sound."""
import wave,numpy as np
from pathlib import Path
SR=48000; D=12; N=SR*D
rng=np.random.default_rng(403); mix=np.zeros((N,2),dtype=np.float64)
def add(at,s,pan=0):
    i=round(at*SR); s=np.asarray(s); a=max(0,i); b=min(N,i+len(s)); 
    if b<=a:return
    g=np.sqrt(np.array([(1-pan)/2,(1+pan)/2]));mix[a:b]+=s[a-i:b-i,None]*g
def time(d):return np.arange(int(d*SR))/SR
def noise(n,period=7):return np.convolve(rng.standard_normal(n),np.ones(period)/period,'same')
def env(t,atk,dec):return np.minimum(t/atk,1)*np.exp(-t/dec)
t=time(D)
ambient=(.035*np.sin(2*np.pi*42*t)+.020*np.sin(2*np.pi*77*t+.5*np.sin(t*.7))+.04*noise(N,180))
ambient*=np.where(t<8.72,1,.25);add(0,ambient)
for i,at in enumerate(np.arange(.1,5.02,.244)):
    tt=time(.17);foot=(.20*np.sin(2*np.pi*(82*tt-120*tt**2))+.12*noise(len(tt),9))*env(tt,.005,.046);add(at,foot,(-1)**i*.26)
    tt=time(.14);add(at+.036,.055*noise(len(tt),3)*env(tt,.008,.035),(-1)**i*.25)
for i,at in enumerate(np.arange(5.20,7.16,.45)):
    tt=time(.19);add(at,(.16*np.sin(2*np.pi*(76*tt-80*tt**2))+.08*noise(len(tt),10))*env(tt,.006,.056),(-1)**i*.18)
# blast, impact echoes and fragments
tt=time(2.7); blast=(.46*np.sin(2*np.pi*(57*tt-7*tt**2))+.46*noise(len(tt),15)+.17*noise(len(tt),2))*env(tt,.008,.42);add(.73,blast,.0)
for i in range(35):
    at=.81+rng.uniform(0,1.9);tt=time(.10);s=(.10*np.sin(2*np.pi*rng.uniform(700,3000)*tt)+.09*noise(len(tt),3))*env(tt,.002,.025);add(at,s,rng.uniform(-.8,.8))
# bulkhead motor and slam
tt=time(.83);motor=(.085*np.sin(2*np.pi*(92*tt+35*tt**2))+.10*noise(len(tt),12))*np.sin(np.pi*tt/.83)**.5;add(4.23,motor,.2)
tt=time(.72);add(5.01,(.29*np.sin(2*np.pi*(48*tt-10*tt**2))+.29*noise(len(tt),9))*env(tt,.004,.15),.12)
# air hiss, breath, panel contact
tt=time(1.0);add(5.15,.095*noise(len(tt),4)*np.sin(np.pi*tt)**2,.35)
for at in [1.1,2.4,3.8,5.8,6.8]:
    tt=time(.43);add(at,.06*noise(len(tt),12)*np.sin(np.pi*tt/.43)**2,0)
tt=time(.28);add(7.59,(.06*noise(len(tt),2)+.07*np.sin(2*np.pi*780*tt))*env(tt,.004,.04),.2)
# non-musical radio pings; sync rescue beacon pulses and reveal.
for at in [7.82,8.19,8.56,9.30,10.05,10.80,11.55]:
    tt=time(.22);add(at,(.09*np.sin(2*np.pi*(1150*tt-180*tt**2))+.035*noise(len(tt),3))*env(tt,.012,.06),.05)
tt=time(3.28);thr=(.095*np.sin(2*np.pi*(36*tt+5*tt**2))+.10*noise(len(tt),100))*np.minimum(tt/.55,1)*np.minimum((3.28-tt)/.35,1);add(8.72,thr,-.2)
mix=np.tanh(mix*1.35);mix*=np.minimum(t/.10,1)[:,None]*np.minimum((D-t)/.16,1)[:,None]
peak=np.max(np.abs(mix));mix*=.88/max(.88,peak)
with wave.open('sound.wav','wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
