#!/bin/bash
# 点検: gate.sh <フォルダー（全部の場所）> <印> [同時に動かす数]   全部のテストを回し、まとめを $WORK/log-<印>/sum.txt に書く
D=$1; L=$WORK/log-$2; P=${3:-3}; rm -rf "$L"; mkdir -p "$L"; cd "$D" || exit 1
export WORK D L PAGE=file://$L/index.html; cp index.html "$L/index.html"
python3 -I - "$D" "$L" <<'P'
import json,sys
D,L=sys.argv[1:];J=json.load(open(D+'/dev/test-bridges-traffic.json'));json.dump(J[:1],open(L+'/br.json','w'));json.dump([{"js":"start()"}]+J[1:],open(L+'/tr.json','w'))
P
one(){ n=$1; shift; t0=$(date +%s); timeout 500 "$@" > "$L/$n.txt" 2>&1; echo "$n 終了コード$? $(( $(date +%s)-t0 ))秒" >> "$L/sum.txt"; }
export -f one
{ echo "one lost1 node dev/touch-lost.js abcdefg"; echo "one pad node dev/touch-pad.js"; echo "one lost2 node dev/touch-lost.js hijklm"; echo "one bridge node dev/shot.js p \"\$(cat \$L/br.json)\""; echo "one walls node dev/shot.js p \"\$(cat dev/test-walls.json)\""; echo "one traffic node dev/shot.js p \"\$(cat \$L/tr.json)\""; echo "one pc node dev/pc.js"; echo "one touch node dev/touch.js"; [ -f dev/walk.js ] && { echo "one walk1 node dev/walk.js r"; echo "one walk2 node dev/walk.js thc"; echo "one walk3 node dev/walk.js p"; }; [ -f dev/battle.js ] && { for k in t l w s p; do echo "one battle$k node dev/battle.js $k"; done; }; [ -f dev/ship.js ] && { echo "one ship1 node dev/ship.js ride quay menu"; echo "one ship2 node dev/ship.js crash"; for k in T L D N S B; do echo "one route$k node dev/ship.js route$k"; done; }; } | xargs -d '\n' -P "$P" -I{} bash -c '{}'
echo "=== まとめ"; python3 -I "$D/dev/look/judge.py" "$L" | tee "$L/judge.txt"; echo "judge 終了コード${PIPESTATUS[0]}" >> "$L/sum.txt"; cat "$L/sum.txt"; echo "テスト $(wc -l < "$L/sum.txt")個、通過 $(grep -c "終了コード0" "$L/sum.txt")個、×のあるファイル: $(grep -l "×" "$L"/*.txt | xargs -r -n1 basename | tr "\n" " ")"; for n in lost1 lost2 pad; do echo "$n: ○$(grep -c '○' $L/$n.txt) ×$(grep -c '×' $L/$n.txt) $(tail -1 $L/$n.txt | cut -c1-160)"; done; for n in battlet battlel battlew battles battlep touch pc walk1 walk2 walk3 ship1 ship2 routeT routeL routeD routeN routeS routeB; do [ -f $L/$n.txt ] && { echo "== $n"; tail -4 $L/$n.txt | cut -c1-400; }; done; for n in walls bridge traffic; do echo "== $n"; cut -c1-2600 $L/$n.txt; done
