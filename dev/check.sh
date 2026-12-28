#!/bin/bash
# まとめて文法チェック＋組み立て（ファイルの一覧は build.py から読む）
cd "$(dirname "$0")/.."; T=$(mktemp --suffix=.js); L=$(python3 -c "import re;print(' '.join(re.findall(r\"'([\w.]+\.js)'\",re.search(r'for f in \[(.*?)\]',open('build.py',encoding='utf8').read()).group(1))))"); for f in $L; do cat "src/$f"; echo; done > $T; node --check $T && python3 build.py
