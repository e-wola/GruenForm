#!/bin/bash
# usage: dl.sh name url   (resumable, retries)
n="$1"; u="$2"; f="docs/raw/$n.jpg"
for i in $(seq 1 40); do
  curl -s -C - --max-time 60 -o "$f" "$u"
  sz=$(stat -c %s "$f" 2>/dev/null || echo 0)
  rs=$(curl -sI --max-time 20 "$u" | tr -d '\r' | awk -F': ' 'tolower($1)=="content-length"{print $2}')
  [ -n "$rs" ] && [ "$sz" -ge "$rs" ] && { echo "done $n $sz"; exit 0; }
done
echo "FAILED $n"
