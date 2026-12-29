#!/bin/bash
# 公開ページが手元の index.html と同じになるまで待つ（長くて5分）
cd "${1:-$(dirname "$0")/../..}"; W=$(cat version.txt); H=$(sha256sum index.html | cut -c1-16)
for i in $(seq 1 60); do V=$(timeout 10 curl -s "https://yoshitarok.github.io/santo-drive/version.txt?c=$RANDOM$i"); [ "$V" = "$W" ] && break; sleep 5; done
echo "公開 $V / 手元 $W $(date -u +%H:%M:%S)"; for i in 1 2 3; do X=$(timeout 40 curl -s "https://yoshitarok.github.io/santo-drive/?c=$RANDOM" | sha256sum | cut -c1-16); [ "$X" = "$H" ] && break; sleep 4; done; echo "中身 $X / 手元 $H"
