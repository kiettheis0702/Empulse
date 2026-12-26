#!/usr/bin/env bash
# bash build.sh <final|nhap> [đầu ra không đuôi] [số worker]  (Git Bash)
set -e; cd "$(dirname "$0")"; S=$(basename "$PWD"); export PYTHONUTF8=1 VOICE=$1; PY=../../.venv/Scripts/python; W=../../work/$S/$1; O=${2:-../../output/$S}
mkdir -p $W; if [ "$1" = nhap ]; then $PY make_timing.py; V=none; else $PY make_timing.py $1; V=$1; fi; $PY render.py info > $W/info.raw; grep '^{' $W/info.raw > $W/info.json
$PY render.py video $W/silent.mp4 ${3:-4} & A=$!; $PY audio.py $V $W/a.wav & B=$!; wait $A; wait $B
$PY srt.py $O.srt $W/info.json
ffmpeg -v error -y -i $W/silent.mp4 -i $W/a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $O.mp4
