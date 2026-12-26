#!/usr/bin/env bash
# bash build.sh <final|nhap> [đầu ra không đuôi] [số tiến trình hình=4]  (Git Bash). final lấy giọng Codex giao ở projects/3-chien-luoc/voice
set -e; cd "$(dirname "$0")"; S=$(basename "$PWD"); export PYTHONUTF8=1 VOICE=$1; VP=../../work/$S/venv/Scripts/python; PY=../../.venv/Scripts/python; W=../../work/$S/$1; O=${2:-../../output/$S}
mkdir -p "$W" voice "$(dirname "$O")"; if [ "$1" = nhap ]; then $PY make_timing.py; V=none; else cp ../3-chien-luoc/voice/$1.{wav,timing.json} voice/; $PY make_timing.py $1; V=$1; fi
[ -f web/tex/kt.js ] || $VP scripts/prep.py
$VP scripts/render.py info $W/info.json
$VP scripts/render.py seq $W/cam.mp4 $(${VP} -c "import json;print(0,json.load(open('$W/info.json',encoding='utf8'))['end'])") ${3:-4} & A=$!; $PY audio.py $V $W/a.wav & B=$!; wait $A; wait $B
$PY srt.py $O.srt $W/info.json
ffmpeg -v error -y -i $W/cam.mp4 -i $W/a.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart $O.mp4
