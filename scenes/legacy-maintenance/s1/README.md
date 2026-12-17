# LEGACY_MAINTENANCE, Act I, Scene 1

INT. CAMPUS OPS FLOOR - NIGHT. Mara and Devon on the settlement drift. 1:45, 1080x1920, 30 fps, voiced.

Built on the `/stick-figure` engine (`lib.js`, `chars.js` and `env.js` are copied from it; `chars.js` adds hair, glasses and a talking mouth),
with a two-voice dialogue in place of a single voiceover.

| File | What |
|---|---|
| `dialogue.json` | the lines, who says them, the pause before each, and `say` for how the voice should pronounce them |
| `tools/tts_dialogue.py` | Kokoro voices (Mara `af_heart`, Devon `am_michael`) -> `audio/vo.wav` and `web/timeline.js` (line times, subtitles, lip-sync) |
| `web/office.js` | the ops floor set, Mara, Devon, the props |
| `web/inserts.js` | the tablet, the legacy module, the patch loop, the audit replay, the Frankfurt penny, `ledger_reconcile.c` |
| `web/shots.js` | 17 shots, timed to the dialogue by line id, so a new take re-times itself |
| `audio.py` | room tone, keyboard, footsteps, cues and a quiet score, mixed under the voices |

Build: `bash tools/make.sh` (needs `bash kit/setup.sh --voice` once). `KEEP_VOICE=1` reuses the recorded take.
Stills: `node tools/render.js stills 8,46,80` from this folder.
