#!/bin/bash
# PRビデオをまとめて作る: build.sh draft（下書き 960x540） / build.sh final（仕上げ 1920x1080）
# 撮影は途中で止まっても、もう一度動かせば続きから撮る。final は JOBS=3 のように同時に動かす数を増やせる
set -e
: "${WORK:?先に export WORK=作業用フォルダ をしてください}"
cd "$(dirname "$0")/.."; K=${1:-draft}; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; mkdir -p "$WORK/out"
[ -f "$WORK/out/music.wav" ] || python3 -I pr/music.py "$WORK/out"
for i in $(seq 1 "${JOBS:-1}"); do node pr/capture.js "$K" & sleep 2; done; wait
node pr/capture.js "$K"                                       # 取りこぼしがないかの確認
python3 -I pr/compose.py "$K"
