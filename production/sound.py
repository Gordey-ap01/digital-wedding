"""Original 120 BPM dance track and spoken cues for the wedding goose. Gordey_ap01."""
import sys
import wave
from pathlib import Path
import numpy as np

P = Path(__file__).resolve().parents[1] / '.tmp'
S = 44100
rng = np.random.default_rng(42)
lines = [
    (0.25, 3.46, "Я гусь со стороны невесты. Все за мной!"),
    (4.08, 2.71, "Можно даже сидя. Поехали!"),
    (8.02, 1.74, "Машем руками!"),
    (13.94, 1.61, "Ой, парик!"),
    (16, 1.75, "Печём торт. Хлопаем!"),
    (18.89, .6, "Хлоп!"), (19.9,.61,"Хлоп!"),
    (22.15,1.58,"Я на диете!"),
    (24.03,1.84,"Ловим букет! Руки вверх!"),
    (26.77,.67,"Лови!"),(28.71,.66,"Лови!"),
    (30.85, .95, "Брокколи?!"),
    (32,1.88,"Прыгаем! Или руки вверх!"),
    (34.68,.64,"Прыг!"),(36.68,.64,"Прыг!"),(38.33,1.53,"Кто звал лимузин?!"),
    (40.04,1.6,"Фотограф! Замри!"),
    (43.8,1.58,"А теперь, как в паспорте!"),
    (48.01,1.45,"Ещё быстрее!"),
    (49.72,.69,"Машем!"),(51.72,.65,"Хлоп!"),(53.66,.68,"Прыг!"),
    (56,1.87,"Все вместе! За молодых!"),
    (59.6,2.77,"А теперь танцевать! Я с вами!"),
]
if '--voice' in sys.argv:
    from piper_tts import PiperVoice
    voice = PiperVoice.load(P / 'denis.onnx')
    for j, (at,limit,text) in enumerate(lines):
        with wave.open(str(P / f'g{j}.wav'),'wb') as out:
            voice.synthesize_wav(text,out)
    sys.exit(0)

def timeline(length):
    return np.arange(int(S * length)) / S

mix = np.zeros(64*S)
def add(at,waveform):
    a=round(at*S)
    n=min(len(waveform),len(mix)-a)
    if n>0:
        mix[a:a+n]+=waveform[:n]

def tone(at,f,d,gain,kind):
    t=timeline(d)
    x=t*f*2*np.pi
    w=np.sin(x)+.34*np.sin(x*2)+.18*np.sin(x*3)
    if kind=='keys':
        w= np.sin(x+.65*np.sin(x*2.002))+np.sin(x*1.005)*.5
    if kind=='lead':
        w= np.sin(x+4*np.sin(x*.5)*np.exp(-t*14))+.35*np.sin(2*x)
    add(at,w*gain*np.exp(-t*1.6/d)*np.minimum(1,t*120)*np.minimum(1,(d-t)*70))

def note(m):
    return 440*2**((m-69)/12)

def drop(at,mode=1):
    t=timeline(.33)
    freq=230+300*np.sin(np.pi*t/.33)+80*np.sin(t*56)
    phase=2*np.pi*np.cumsum(freq)/S
    add(at,.23*(np.sin(phase)+.61*np.sin(phase*2))*np.sin(t*np.pi/.33)**.7)

chords=[[62,65,69,72],[58,62,65,69],[65,69,72,76],[60,64,67,70]]
for beat in range(128):
    at=beat*.5
    chord=chords[(beat//4)%4]
    thin=beat<8 or 80<=beat<92 or beat>=125
    if not thin or beat%2==0:
        t=timeline(.42)
        add(at,.58*np.sin(2*np.pi*(51*t+3.1*(1-np.exp(-53*t))))*np.exp(-10*t))
    if beat%2:
        t=timeline(.24)
        noise=rng.normal(size=len(t))
        add(at, (.14*noise+.23*np.sin(2*np.pi*184*t))*np.exp(-16*t))
        for delta in [0,.013,.024]:
            add(at+delta,.105*rng.normal(size=len(t))*np.exp(-43*t))
    if not thin:
        for sync in ([0,.25,.375] if beat%4==3 else [0,.25]):
            t=timeline(.095)
            add(at+sync,.055*np.diff(rng.normal(size=len(t)+1))*np.exp(-40*t))
        for offset in ([0,.37] if beat%2 else [0,.25]):
            tone(at+offset,note(chord[0]-24+(12 if offset else 0)),.18 if offset else .29,.25 if not offset else .14,'bass')
        if beat%16>=8 or beat>=96:
            tone(at+.125,note(chord[[2,1,0,1,3,2,1,2][beat%8]]+12),.22,.094,'lead')
    for n in chord:
        tone(at+(.25 if not thin else 0),note(n),.23 if not thin else .47,.064,'keys')
for at in [8,16,24,32,40,48,56,60]:
    for k in range(6):
        tone(at-.65+k*.089,440*2**(k/7),.135,.079,'keys')
for at in [13.52,14.68,22.64,27,29,31.25,35,37,39,42,46,54,60,62.76,63.15]:
    drop(at)
for at in (42,46):
    t=timeline(.3)
    for offset in (0,.108):
        add(at+offset,rng.normal(size=len(t))*.25*np.exp(-32*t))
for j,(at,limit,text) in enumerate(lines):
    with wave.open(str(P / f'g{j}.wav'),'rb') as f:
        v=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)
        rate=f.getframerate()
    v=v/np.max(np.abs(v))
    indices=np.where(abs(v)>.012)[0]
    v=v[max(0,indices[0]-260):indices[-1]+400]
    length=min(limit,len(v)/(rate*1.08))
    v=np.interp(np.linspace(0,len(v)-1,int(S*length)),np.arange(len(v)),v)
    a=int(S*at)
    duck=int(.08*S)
    mix[a-duck:a]*=np.linspace(1,.48,duck)
    mix[a:a+len(v)]*=.48
    mix[a+len(v):a+len(v)+duck]*=np.linspace(.48,1,duck)
    add(at,.78*np.tanh(2.15*v))
mix[-S:]*=np.linspace(1,0,S)
with wave.open(str(P / 'dance.wav'),'wb') as out:
    out.setparams((1,2,S,0,'NONE','not compressed'))
    out.writeframes((np.tanh(mix*1.28)*30400).astype('<i2').tobytes())
