#!/usr/bin/env bash
# [NEN=toi] bash build.sh <hai-dang|nhap> [tiến trình hình=6]  (Git Bash). NEN=toi = bản nền tối. nhap = không giọng, mốc ước lượng
set -e; cd "$(dirname "$0")"; S=$(basename "$PWD"); export PYTHONUTF8=1 VOICE=$1; PY=../../.venv/Scripts/python; W=../../work/$S/$1; O=../../output/$S; if [ "$NEN" = toi ]; then export PG=index-toi.html; O=$O-toi; fi; mkdir -p $W
if [ "$1" = nhap ]; then $PY make_timing.py; V=none; O=$O.nhap; else $PY make_timing.py $1; V=$1; fi
$PY soi.py; $PY render.py info $W/info.json
$PY render.py seq $W/silent$NEN.mp4 ${2:-6} & A=$!; $PY audio.py $V $W/a.wav & B=$!; wait $A; wait $B
$PY srt.py $O.srt $1
ffmpeg -v error -y -i $W/silent$NEN.mp4 -i $W/a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $O.mp4; ls -la $O.mp4
