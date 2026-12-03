#!/usr/bin/env bash
# 校验原创期刊、构建并提交妙搭发布：bash pipeline/run.sh --publish
set -euo pipefail

if [ "${1:-}" != --publish ]; then
  echo "Next AI 2.0 由审核完成的原创稿生成，发布入口为 bash pipeline/run.sh --publish"
  exit 0
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_ID="${MIAODA_APP_ID:-app_17k2re49n4a}"
STATE_DIR="$ROOT/pipeline/.state"
LOG="$STATE_DIR/run-$(date +%Y%m%d).log"
mkdir -p "$STATE_DIR"
export PATH="/opt/python3.12/bin:/home/user/vm/resource-loader/bin:$PATH"
export MIAODA_CLIENT_BASE_PATH="/app/$APP_ID"
PYTHON="${PYTHON_BIN:-python3}"

exec >> "$LOG" 2>&1
exec 9>> "$STATE_DIR/run.lock"
# 子进程在继承的文件描述符上加锁，锁随本次运行退出而释放。
if "$PYTHON" -c '
import fcntl
import sys
try:
    fcntl.flock(9, fcntl.LOCK_EX | fcntl.LOCK_NB)
except BlockingIOError:
    sys.exit(75)
'; then
  :
else
  status=$?
  if [ "$status" -eq 75 ]; then
    echo "[$(date '+%F %T')] 已有同步任务在运行，跳过本次执行"
    exit 0
  fi
  exit "$status"
fi

trap 'status=$?; echo "===== $(date "+%F %T") 结束（退出码 $status） ====="' EXIT
find "$STATE_DIR" -name 'run-*.log' -mtime +7 -delete 2>/dev/null || true
echo "===== $(date '+%F %T') 开始 ====="

if ! deploy_help=$(lark-cli apps +deploy --help 2>&1) || [[ "$deploy_help" != *--skip-build* ]]; then
  echo "当前 lark-cli 缺少云主机的 apps +deploy --skip-build 命令"
  exit 1
fi
lark-cli apps +get --app-id "$APP_ID" --as user --format json |
  "$PYTHON" -c 'import json, sys
result = json.load(sys.stdin)
if result.get("ok") is not True:
    sys.exit("无法读取妙搭应用：" + str(result.get("error")))'

cd "$ROOT/ai-news-app"
npm run build
echo "构建完成"

release_id=$(lark-cli apps +deploy --app-id "$APP_ID" --as user --skip-build --no-verify --format json |
  "$PYTHON" -c 'import json, sys
result = json.load(sys.stdin)
data = result.get("data") or {}
if result.get("ok") is not True or not data.get("release_id") or data.get("status") == "failed":
    sys.exit("提交发布失败：" + str(result.get("error") or data))
print(data["release_id"])')
echo "已提交 Next AI 发布 $release_id"

status=""
for ((attempt = 1; attempt <= 15; attempt++)); do
  if status=$(lark-cli apps +release-get --app-id "$APP_ID" --release-id "$release_id" --as user --format json |
    "$PYTHON" -c 'import json, sys
result = json.load(sys.stdin)
if result.get("ok") is not True:
    sys.exit("无法查询发布状态：" + str(result.get("error")))
data = result["data"]
if data["status"] == "failed" and data.get("error_logs"):
    print(json.dumps(data["error_logs"], ensure_ascii=False), file=sys.stderr)
print(data["status"])'); then
    case "$status" in
      finished) break ;;
      failed) echo "发布失败 $release_id"; exit 1 ;;
    esac
  fi
  if ((attempt < 15)); then sleep 20; fi
done
if [ "$status" != finished ]; then
  echo "等待发布结果超时 $release_id"
  exit 1
fi
echo "发布完成 $release_id"

# 自动备份本次生成的数据，手动运行 sync_github.sh 仍可备份源码。
bash "$ROOT/sync_github.sh" --articles-only "资讯数据同步：$(date '+%Y-%m-%d %H:%M')" || echo "GitHub 同步失败"
