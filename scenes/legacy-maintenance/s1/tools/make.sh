#!/usr/bin/env bash
# Build scene 1 end to end: two-voice dialogue -> sound mix -> picture (shots in parallel) -> s1.mp4
#   bash tools/make.sh            (from anywhere)   KEEP_VOICE=1 reuses audio/vo.wav   WORKERS=4
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; cd "$DIR"
KIT="$(cd ../../../kit && pwd)"; PY="$KIT/.venv/bin/python"; WORKERS="${WORKERS:-4}"
[ "${KEEP_VOICE:-0}" = "1" ] || "$PY" tools/tts_dialogue.py
"$PY" audio.py
rm -rf seg; mkdir -p seg
N=$(grep -c "^shot(" web/shots.js); pids=()
for ((w = 0; w < WORKERS; w++)); do
  ids=""; for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
  [ -n "$ids" ] && { node tools/render.js segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }
done
for p in "${pids[@]}"; do wait "$p"; done
[ "$(ls seg/shot_??.mp4 | wc -l)" -eq "$N" ] || { echo "a shot failed, see seg/log*.txt"; exit 1; }
for f in seg/shot_??.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "alimiter=limit=0.8,loudnorm=I=-16:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart s1.mp4
echo "done: $DIR/s1.mp4"
