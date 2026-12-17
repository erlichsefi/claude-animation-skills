# Two-voice dialogue with Kokoro, run from the scene folder: reads dialogue.json, writes
#   audio/vo.wav            the whole scene's dialogue, both voices, placed on one timeline
#   audio/vo_<WHO>.wav      one stem per speaker (for the mix)
#   web/timeline.js         line times, subtitle phrases and a 30 fps mouth envelope per speaker
# Run with the kit's venv:  ../../../kit/.venv/bin/python tools/tts_dialogue.py
import json, os, re, shutil, tempfile, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader

HERE = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
KIT = os.path.realpath(os.path.join(HERE, "..", "..", "..", "kit"))
FPS = 30

data = espeakng_loader.get_data_path()
if len(data) > 100:
    short = os.path.join(tempfile.gettempdir(), "kokoro-espeak-ng-data")
    if not os.path.exists(os.path.join(short, "phontab")):
        shutil.rmtree(short, ignore_errors=True); shutil.copytree(data, short)
    data = short
k = Kokoro(os.path.join(KIT, "models/kokoro-v1.0.onnx"), os.path.join(KIT, "models/voices-v1.0.bin"),
           espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data))

D = json.load(open("dialogue.json"))
os.makedirs("audio", exist_ok=True)
clips, sr = [], 24000
for L in D["lines"]:
    voice, speed = D["voices"][L["who"]]
    s, sr = k.create(L.get("say", L["text"]), voice=voice, speed=speed, lang="en-us")
    a = np.abs(s); idx = np.where(a > 0.01)[0]
    s = s[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.06 * sr)]
    clips.append(s.astype(np.float32))

# place the lines
t = D["lead"]; placed = []
for i, (L, s) in enumerate(zip(D["lines"], clips)):
    if i: t += L.get("gap", 0.35)
    placed.append((t, s)); t += len(s) / sr
dur = t + D["tail"]
N = int(dur * sr) + 1
whos = sorted(D["voices"])
stems = {w: np.zeros(N, np.float32) for w in whos}
for L, (t0, s) in zip(D["lines"], placed):
    i = int(t0 * sr); stems[L["who"]][i:i + len(s)] += s
vo = sum(stems.values())
sf.write("audio/vo.wav", vo, sr)
for w in whos: sf.write(f"audio/vo_{w}.wav", stems[w], sr)

# mouth envelope: RMS per frame, normalised per speaker
nf = int(dur * FPS) + 1; hop = sr // FPS
lip = {}
for w in whos:
    x = stems[w]; e = np.array([np.sqrt(np.mean(x[f * hop:(f + 1) * hop] ** 2)) if f * hop < len(x) else 0 for f in range(nf)])
    e = e / (np.percentile(e[e > 1e-4], 95) + 1e-9)
    lip[w] = [round(float(min(1, v)), 2) for v in e]

def phrases(text, maxc=64):
    # one subtitle per sentence; a long sentence splits at the comma nearest its middle, else at the middle word
    def split(p):
        if len(p) <= maxc: return [p]
        words = p.split(); best, cut = None, None
        for i in range(1, len(words)):
            left = " ".join(words[:i]); score = abs(len(left) - len(p) / 2) - (25 if left.endswith((",", ";")) else 0)
            if best is None or score < best: best, cut = score, i
        return split(" ".join(words[:cut])) + split(" ".join(words[cut:]))
    out = []
    for sent in [x.strip() for x in re.split(r"(?<=[.?!])\s+", text) if x.strip()]: out += split(sent)
    merged = []   # a very short sentence ("Good.") rides with the next one when both fit
    for p in out:
        if merged and len(merged[-1]) < 14 and len(merged[-1]) + 1 + len(p) <= maxc: merged[-1] += " " + p
        else: merged.append(p)
    return merged

lines, subs = [], []
for L, (t0, s) in zip(D["lines"], placed):
    d = len(s) / sr
    lines.append({"id": L["id"], "who": L["who"], "s": round(t0, 3), "e": round(t0 + d, 3), "text": L["text"]})
    # voiced-time curve: share the line's speaking time by characters, skipping its pauses
    fr = int(0.02 * sr); env = np.array([np.abs(s[j:j + fr]).max() for j in range(0, len(s), fr)])
    voiced = (env > 0.02).astype(float); cum = np.concatenate([[0], np.cumsum(voiced)]); cum /= max(cum[-1], 1)
    def at(frac): j = int(np.searchsorted(cum, frac)); return t0 + min(j, len(env)) * fr / sr
    ph = phrases(L["text"]); tot = sum(len(p) for p in ph); acc = 0
    for p in ph:
        a = at(acc / tot); acc += len(p); b = at(acc / tot)
        subs.append({"who": L["who"], "s": round(a - .05, 3), "e": round(b + .15, 3), "text": p})
# no overlaps, short holes closed
for i in range(len(subs) - 1):
    if subs[i + 1]["s"] - subs[i]["e"] < .6: subs[i]["e"] = subs[i + 1]["s"]
open("web/timeline.js", "w").write("const TL=" + json.dumps({"dur": round(dur, 3), "lines": lines, "subs": subs, "lip": lip}) + ";\n")
print(f"dialogue {dur:.2f}s, {len(lines)} lines, {len(subs)} subtitles")
for l in lines: print(f'{l["s"]:7.2f} {l["e"]:7.2f} {l["who"]:5} {l["text"][:60]}')
