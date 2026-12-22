#!/usr/bin/env bash
# [NEN=sang] bash build.sh <giong> [đầu ra]  — NEN=sang là bản nền sáng; dựng cả video theo voice/<giong>.wav + .timing.json (Git Bash)
set -e; cd "$(dirname "$0")"; export PYTHONUTF8=1 VOICE=$1; PY=../../.venv/Scripts/python; W=../../work/2k10-mot-nam-sau/$1${NEN:+-$NEN}; O=${2:-../../output/2k10-mot-nam-sau.$1}
mkdir -p $W; $PY make_timing.py $1; $PY render.py info > $W/info.json
$PY render.py video $W/silent.mp4 5 & A=$!; $PY audio.py $1 $W/a.wav & B=$!; wait $A; wait $B
$PY srt.py $O.srt $W/info.json
ffmpeg -v error -y -i $W/silent.mp4 -i $W/a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $O.mp4
(cd ../.. && .venv/Scripts/python -m media_common.video_library) || echo 'Mo Kho video.cmd de cap nhat lai danh sach.'
