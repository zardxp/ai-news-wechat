#!/usr/bin/env bash
# 常驻循环：每个偶数小时的第 10 分钟执行一次 run.sh（cron 守护进程不可用时的替代）
while true; do
  now=$(date +%s)
  # 下一个偶数小时 :10
  h=$(date +%-H); next_h=$(( (h/2)*2 + 2 ))
  target=$(date -d "today $(printf '%02d' $((next_h%24))):10" +%s)
  [ "$target" -le "$now" ] && target=$(date -d "tomorrow $(printf '%02d' $((next_h%24))):10" +%s)
  sleep $(( target - now ))
  bash /home/user/Doubao/chats/38457645579442178/pipeline/run.sh
done
