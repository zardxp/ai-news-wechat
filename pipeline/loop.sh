#!/usr/bin/env bash
# 每个偶数小时的第 10 分钟执行一次 run.sh（cron 不可用时的替代）。
set -eu

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
while true; do
  delay=$("${PYTHON_BIN:-python3}" -c '
import math
import time
now = time.time()
target = math.floor(now / 60) * 60 + 60
while True:
    local = time.localtime(target)
    if local.tm_hour % 2 == 0 and local.tm_min == 10:
        break
    target += 60
print(math.ceil(target - now))
')
  sleep "$delay"
  bash "$HERE/run.sh" || echo "[$(date '+%F %T')] 同步失败，等待下次调度"
done
