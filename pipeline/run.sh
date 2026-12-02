#!/usr/bin/env bash
# AI资讯 定时任务：同步 RSS → 写多维表格 → 导出 JSON → 构建并发布到妙搭
# 用法：bash /home/user/Doubao/chats/38457645579442178/pipeline/run.sh
set -euo pipefail
ROOT="/home/user/Doubao/chats/38457645579442178"
APP_ID="app_17k2re49n4a"
LOG="$ROOT/pipeline/.state/run-$(date +%Y%m%d).log"
mkdir -p "$ROOT/pipeline/.state"
export PATH="/opt/python3.12/bin:/home/user/vm/resource-loader/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
# 本地构建（--skip-build）时妙搭不会注入路由前缀，必须手动指定，否则资源与路由按根路径解析导致白屏
export MIAODA_CLIENT_BASE_PATH="/app/app_17k2re49n4a"
cd "$ROOT/pipeline"
{
  echo "===== $(date '+%F %T') 开始 ====="
  if ! lark-cli apps +get --app-id "$APP_ID" --as user --jq '.ok' 2>/dev/null | grep -q true; then
    echo "lark-cli 未登录，跳过本次同步"; exit 0
  fi
  python3 sync.py
  cd "$ROOT/ai-news-app"
  npm run build >/dev/null 2>&1 && echo "构建完成"
  REL=$(lark-cli apps +deploy --app-id "$APP_ID" --as user --skip-build --no-verify --jq '.data | {release_id,status}' | tr -d '\n ') && echo "已提交发布 $REL"
  # 发布新版本后同步源码到 GitHub（zardxp/ai-news-wechat）；同步失败不影响发布流程
  bash "$ROOT/sync_github.sh" "发布新版本同步：${REL:-unknown} $(date '+%Y-%m-%d %H:%M')" || echo "GitHub 同步失败"
} >> "$LOG" 2>&1
# 只保留最近 7 天日志
find "$ROOT/pipeline/.state" -name 'run-*.log' -mtime +7 -delete 2>/dev/null || true
