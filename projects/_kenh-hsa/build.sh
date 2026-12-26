#!/usr/bin/env bash
# bash projects/_kenh-hsa/build.sh <slug> <nhap|hai-dang> [tiến trình=4]   (Git Bash)
set -e; cd "$(dirname "$0")"; export PYTHONUTF8=1 P=$1 VOICE=$2; PY=../../.venv/Scripts/python; W=../../work/$1/$2; O=../../output/$1; [ "$2" = nhap ] && O=$O.nhap; mkdir -p $W
$PY make_timing.py $1 $2; $PY soi.py; $PY render.py info $W/info.json
$PY render.py seq $W/silent.mp4 ${3:-4} & A=$!; $PY mix.py $W/a.wav & B=$!; wait $A; wait $B
$PY srt.py $1 $2 $O.srt; ffmpeg -v error -y -i $W/silent.mp4 -i $W/a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $O.mp4; ls -la $O.mp4
