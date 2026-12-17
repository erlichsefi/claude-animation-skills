# Sound for scene 1: room tone, Mara's mechanical keyboard, footsteps, a few cues, a quiet night score, the two voices.
# Reads audio/vo.wav and web/timeline.js; writes audio/mix.wav.   Run: ../../../kit/.venv/bin/python audio.py
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 44100
TL = json.loads(open('web/timeline.js').read().split('=', 1)[1].rstrip().rstrip(';'))
L = {l['id']: l for l in TL['lines']}
S = lambda i: L[i]['s']; E = lambda i: L[i]['e']
DUR = TL['dur']; N = int(DUR * SR)
rng = np.random.default_rng(7)
T = lambda n: np.arange(n) / SR
def place(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if 0 <= i < len(buf): buf[i:j] += x[:j - i] * g
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f): b, a = signal.butter(2, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f): b, a = signal.butter(2, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---- sfx ----
def key_click():
    n = int(.05 * SR); t = T(n)
    x = bp(rng.standard_normal(n), 1800, 7000) * np.exp(-t * 260) * .7 + np.sin(2 * np.pi * (380 + rng.uniform(-40, 40)) * t) * np.exp(-t * 90) * .35
    return x
def step():
    n = int(.12 * SR); t = T(n); return lp(rng.standard_normal(n), 500) * np.exp(-t * 45) * .9
def chime(f, d=1.0):
    n = int(d * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 4) * np.minimum(1, t / .004) * .4
def pop(f=900):
    n = int(.1 * SR); t = T(n); return np.sin(2 * np.pi * np.cumsum(f * (1 + 6 * t)) / SR) * np.exp(-t * 45) * .5
def whoosh(d=.4):
    n = int(d * SR); t = T(n); return bp(rng.standard_normal(n), 600, 5000) * np.sin(np.pi * t / d) ** 2 * .6
def thunk():
    n = int(.4 * SR); t = T(n); return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 14) + lp(rng.standard_normal(n), 1200) * np.exp(-t * 50) * .6)
def stinger():
    n = int(1.6 * SR); t = T(n); x = np.zeros(n)
    for m in (38, 45, 51): x += np.sin(2 * np.pi * midi(m) * t) * .3
    th = thunk(); return lp(x, 900) * np.exp(-t * 2.2) + np.pad(th, (0, n - len(th)))

sfx = np.zeros(N)
# keyboard: slow, deliberate, rhythmic; only while Mara is typing on screen
def typing(t0, t1, rate=3.6):
    t = t0
    while t < t1:
        place(sfx, key_click(), t, rng.uniform(.5, .8)); t += 1 / rate * rng.uniform(.75, 1.25)
typing(.3, S('d1') + 3.0, 3.4)           # establishing, close-up, Devon arrives
typing(S('d2'), S('m2') - .6, 2.6)       # under Devon's FX line
typing(S('d6') - .3, S('m11') - .8, 2.2) # the watchmaker at work
typing(S('m11') - .45 + 2.9, DUR - .5, 3.0)
for i in range(7): place(sfx, step(), S('d1') - .4 + i * .36, .5)   # Devon walks over
# cues
place(sfx, pop(700), S('m1') + .35 + .25, .25)                          # tablet panel
place(sfx, chime(1568, 1.2), S('m3') - .1 + 2.4, .18)                   # leap second 23:59:60
place(sfx, pop(500), S('m3') - .1 + 2.8, .25)                           # guess bubble
place(sfx, thunk(), S('m3') - .1 + 6.4, .35)                            # UNREAD stamp
place(sfx, stinger(), S('m4') - .25 + 6.4, .45)                         # AUDIT MISMATCH
for k in range(5): place(sfx, chime(2093 + k * 40, .3), S('m5') - .2 + .5 + k * .3, .06)  # penny spinning
place(sfx, whoosh(.35), S('m5') - .2 + 2.55, .5)                        # penny gone
place(sfx, pop(1100), S('d4') - .3 + .25, .2)                           # 99.8 panel
place(sfx, chime(1318, 1.0), S('m9') + .4, .2)                          # the diff lands
place(sfx, thunk(), S('m10') - .3 + 2.6, .4)                            # gavel down
# room tone: HVAC + faint mains hum, an espresso hiss at the top
n = N; t = T(n)
room = lp(rng.standard_normal(n), 300) * .05 + np.sin(2 * np.pi * 60 * t) * .006 + np.sin(2 * np.pi * 120 * t) * .003
hiss = bp(rng.standard_normal(int(3 * SR)), 2000, 8000) * np.sin(np.pi * T(int(3 * SR)) / 3) ** 2 * .05
place(room, hiss, .2)

# ---- score: slow minor pads and a soft pulse, night-shift quiet ----
music = np.zeros(N)
def pad(ms, d, g=1.0):
    n = int(d * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for det in (-.003, .003):
            ph = np.cumsum(np.full(n, midi(m) * (1 + det))) / SR; x += np.sin(2 * np.pi * ph) + .25 * np.sin(4 * np.pi * ph)
    x = lp(x / (len(ms) * 2), 1400); e = np.minimum(1, t / 1.6) * np.minimum(1, (d - t) / 1.6)
    return x * e * g
prog = [(45, 52, 57, 60), (41, 48, 57, 60), (43, 50, 55, 59), (40, 47, 55, 59)]   # Am F G Em
bar = 6.0; tt = 0; i = 0
while tt < DUR - 1:
    place(music, pad(prog[i % 4], min(bar + 1.5, DUR - tt)), tt, .5)
    tt += bar; i += 1
# a soft high pulse, like a status LED
def blip(f): n = int(.25 * SR); t = T(n); return np.sin(2 * np.pi * f * t) * np.exp(-t * 18) * .2
tt = 0.0
while tt < DUR - 1:
    place(music, blip(midi(76 if int(tt / 1.5) % 4 else 79)), tt, .35); tt += 1.5
music = lp(music, 4000)

# ---- voices + mix ----
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr); vo = hp(vo, 80)
envv = lp(np.abs(signal.hilbert(vo)), 20)
vo = vo * np.where(envv > .15, (.15 / np.maximum(envv, 1e-6)) ** .4, 1.0); vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
duck = 1 - .5 * np.clip(lp(np.abs(VO), 5) / .05, 0, 1)
mix = VO + music * .16 * duck + sfx * .55 + room
fade = np.ones(N); fl = int(1.2 * SR); fade[-fl:] = np.linspace(1, 0, fl); fade[:int(.8 * SR)] = np.linspace(0, 1, int(.8 * SR))
mix *= fade
out = np.stack([mix, mix], 1); out = out / np.max(np.abs(out)) * .89
sf.write('audio/mix.wav', out, SR)
print('mix', round(DUR, 2), 's')
