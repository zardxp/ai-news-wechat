#!/usr/bin/env bash
# Next AI 每日定时更新入口（默认由 launchd 每天 11:00 触发，11:30 幂等补跑）。
# 用法：bash ai-news-app/scripts/daily-update.sh [--force] [YYYY-MM-DD]
set -euo pipefail

export PATH="/Users/xiejicong/.gemini/antigravity-cli/bin:/Users/xiejicong/.local/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export HOME="/Users/xiejicong"
export LANG="zh_CN.UTF-8"
export TZ="Asia/Shanghai"

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "$APP_DIR/.." && pwd)"
LOG_DIR="$ROOT_DIR/logs"
mkdir -p "$LOG_DIR"

FORCE=0
TODAY="$(date +%F)"
for arg in "$@"; do
  if [[ "$arg" == "--force" ]]; then
    FORCE=1
  elif [[ "$arg" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
    TODAY="$arg"
  else
    echo "未知参数: $arg" >&2
    exit 1
  fi
done
TODAY_COMPACT="${TODAY//-/}"

LOG_FILE="$LOG_DIR/daily-${TODAY}.log"
exec >> "$LOG_FILE" 2>&1
find "$LOG_DIR" -name 'daily-*.log' -mtime +14 -delete 2>/dev/null || true

# 若本机 7890 代理在线则自动启用，避免境外官方源或 search_web 超时。
if nc -z 127.0.0.1 7890 >/dev/null 2>&1; then
  export http_proxy="http://127.0.0.1:7890"
  export https_proxy="http://127.0.0.1:7890"
  export HTTP_PROXY="http://127.0.0.1:7890"
  export HTTPS_PROXY="http://127.0.0.1:7890"
fi

exec 9>> "$LOG_DIR/daily.lock"
if "$ROOT_DIR/.venv/bin/python" -c '
import fcntl, sys
try:
    fcntl.flock(9, fcntl.LOCK_EX | fcntl.LOCK_NB)
except BlockingIOError:
    sys.exit(75)
'; then
  :
else
  status=$?
  if [[ "$status" -eq 75 ]]; then
    echo "[$(date '+%F %T')] 已有更新任务运行中，跳过本次触发"
    exit 0
  fi
  exit "$status"
fi

echo "===== [$(date '+%F %T')] Next AI 每日更新开始 ($TODAY, force=$FORCE) ====="

EDITION_FILE="$APP_DIR/editions/${TODAY}.json"
MARKER_FILE="$LOG_DIR/.published-${TODAY}"

if [[ "$FORCE" -eq 0 && -f "$MARKER_FILE" && -f "$EDITION_FILE" ]]; then
  echo "[$(date '+%F %T')] ${TODAY} 期已发布过（$MARKER_FILE 存在），零 Token 跳过。"
  exit 0
fi

START_TS="$(date +%s)"
CURRENT_STAGE="初始化"
NOTIFY_ON_EXIT=1
NOTIFY_KEY="next-ai-ok-${TODAY}"
if [[ "$FORCE" -eq 1 ]]; then
  NOTIFY_KEY="next-ai-ok-${TODAY}-$(date +%H%M)"
fi

on_exit() {
  local rc=$?
  set +e
  if [[ "${NOTIFY_ON_EXIT:-0}" -ne 1 ]]; then
    return "$rc"
  fi
  local notify_script="$APP_DIR/scripts/notify-feishu.py"
  if [[ ! -f "$notify_script" ]]; then
    return "$rc"
  fi
  if [[ "$rc" -eq 0 ]]; then
    "$ROOT_DIR/.venv/bin/python" "$notify_script" \
      --status success \
      --date "$TODAY" \
      --start-ts "$START_TS" \
      --log-file "$LOG_FILE" \
      --idempotency-key "$NOTIFY_KEY" \
      || echo "[$(date '+%F %T')] 警告：飞书成功通知发送失败" >&2
  else
    "$ROOT_DIR/.venv/bin/python" "$notify_script" \
      --status failed \
      --date "$TODAY" \
      --stage "$CURRENT_STAGE" \
      --exit-code "$rc" \
      --start-ts "$START_TS" \
      --log-file "$LOG_FILE" \
      || echo "[$(date '+%F %T')] 警告：飞书失败通知发送失败" >&2
  fi
  return "$rc"
}
trap on_exit EXIT

if [[ "$FORCE" -eq 1 || ! -f "$EDITION_FILE" ]]; then
  WORK_DIR="$LOG_DIR/work-${TODAY}"
  mkdir -p "$WORK_DIR"

  CURRENT_STAGE="Phase 1：拉取 RSS 候选池与近期篇目"
  echo "[$(date '+%F %T')] [Phase 1] 本地零 Token 拉取 RSS 候选池与近期篇目..."
  "$ROOT_DIR/.venv/bin/python" "$APP_DIR/scripts/fetch-candidates.py" \
    --hours 48 --limit 65 --out "$WORK_DIR/candidates.md"

  "$ROOT_DIR/.venv/bin/python" -c '
import glob, json, os, sys
ed_dir = sys.argv[1]
out_path = sys.argv[2]
files = sorted(glob.glob(os.path.join(ed_dir, "*.json")), reverse=True)[:3]
lines = []
for f in files:
    d = json.load(open(f, encoding="utf-8"))
    ed = d.get("edition")
    lines.append(f"=== {ed} ===")
    for a in d.get("articles", []):
        aid, cat, title = a.get("id"), a.get("category"), a.get("title")
        lines.append(f"{aid} | {cat} | {title}")
open(out_path, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"Wrote {len(lines)} recent title lines to {out_path}")
' "$APP_DIR/editions" "$WORK_DIR/recent-titles.txt"

  NEXT_VERSION="$(node -e "
    const fs = require('node:fs');
    const v = JSON.parse(fs.readFileSync('$APP_DIR/package.json', 'utf8')).version;
    const m = v.match(/^(.*preview\.)(\d+)$/);
    if (m) console.log(m[1] + (Number(m[2]) + 1));
    else {
      const p = v.split('.');
      p[p.length - 1] = String(Number(p[p.length - 1] || 0) + 1);
      console.log(p.join('.'));
    }
  ")"

  PROMPT="$(ROOT_DIR="$ROOT_DIR" WORK_DIR="$WORK_DIR" TODAY="$TODAY" TODAY_COMPACT="$TODAY_COMPACT" NEXT_VERSION="$NEXT_VERSION" \
    "$ROOT_DIR/.venv/bin/python" -c '
import os
from pathlib import Path
tpl = Path(os.environ["ROOT_DIR"], "ai-news-app/scripts/daily-prompt.md").read_text("utf-8")
for k in ["TODAY", "TODAY_COMPACT", "ROOT_DIR", "WORK_DIR", "NEXT_VERSION"]:
    tpl = tpl.replace("{{" + k.replace("ROOT_DIR", "REPO_ROOT") + "}}", os.environ[k])
print(tpl)
')"

  CURRENT_STAGE="Phase 2：无头 agy 采编"
  echo "[$(date '+%F %T')] [Phase 2] 启动无头 agy 采编（target=${TODAY}, next_version=${NEXT_VERSION}）..."
  cd "$ROOT_DIR"
  agy --print "$PROMPT" \
    --mode auto \
    --dangerously-skip-permissions \
    --model gemini-4-hydrogen-high \
    --print-timeout 25m
fi

CURRENT_STAGE="Phase 2 校验：检查期刊文件"
if [[ ! -f "$EDITION_FILE" ]]; then
  echo "[$(date '+%F %T')] 错误：采编完成后未生成 $EDITION_FILE" >&2
  exit 1
fi

CURRENT_STAGE="Phase 3：妙搭构建与发布"
echo "[$(date '+%F %T')] [Phase 3] 校验并发布到妙搭与 GitHub..."
bash "$APP_DIR/scripts/publish-miaoda.sh" "$TODAY"
echo "===== [$(date '+%F %T')] Next AI 每日更新全部完成 ====="
