#!/bin/bash
# 開いてあるブラウザ（repl.js）に命令を送る： c.sh <port> <json>
curl -s -m 280 --data-binary "$2" http://127.0.0.1:$1/
