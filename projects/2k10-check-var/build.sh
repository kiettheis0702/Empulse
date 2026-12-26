#!/usr/bin/env bash
# bash build.sh <van|toan> — dựng bản thử từ voice/<đề>-mo.wav và voice/<đề>-1.wav
set -e; cd "$(dirname "$0")"; export PYTHONUTF8=1; d=$1; PY=../../.venv/Scripts/python; W=../../work/2k10-check-var/$d; O=../../output/2k10-check-var; mkdir -p $W $O
L(){ ffprobe -v error -show_entries format=duration -of csv=p=0 voice/$d-$1.wav | tr -d '\r'; }
export D=$(L mo),$(L 1); $PY render.py $d info $W/info.json >/dev/null
$PY render.py $d video $W/im.mp4 3 & A=$!; $PY audio.py $d $W/info.json $W/a.wav & B=$!; wait $A; wait $B
ffmpeg -v error -y -i $W/im.mp4 -i $W/a.wav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $O/$d-thu.mp4; ffprobe -v error -show_entries format=duration $O/$d-thu.mp4
