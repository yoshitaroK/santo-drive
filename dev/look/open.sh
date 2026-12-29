#!/bin/bash
# ページを開きなおす。読みこみのエラーが出たら、すぐ知らせて止まる： open.sh <port> <html の場所（全部）>   うしろに ?snow=1 も付けられる
H=$(cd "$(dirname "$0")" && pwd); T=$(mktemp)
( timeout 170 "$H/c.sh" $1 "{\"open\":\"file://$2\"}" > "$T" 2>&1 ) & W=$!
for i in $(seq 1 60);do sleep 1.5;kill -0 $W 2>/dev/null||break;r=$(timeout 60 "$H/c.sh" $1 '{"jobs":[{"js":"0"}]}' 2>/dev/null|grep -A5 "^E:");[ -n "$r" ]&&echo "$r";if echo "$r"|grep -q "PE ";then kill $W;exit 1;fi;done
wait $W; cat "$T"
