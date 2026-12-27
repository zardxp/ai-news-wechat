#!/usr/bin/env bash
# Next AI 每日定时更新入口（默认由 launchd 每天 04:00 / 11:00 / 18:00 / 22:00 触发，各 +30 分钟幂等补跑）。
# 用法：bash ai-news-app/scripts/daily-update.sh [--force] [--slot 04|11|18|22] [YYYY-MM-DD]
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
SLOT=""
TODAY="$(date +%F)"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --force)
      FORCE=1
      shift
      ;;
    --slot)
      if [[ $# -lt 2 ]]; then
        echo "缺少 --slot 参数值（仅支持 04、11、18、22）" >&2
        exit 1
      fi
      SLOT="$2"
      shift 2
      ;;
    --slot=*)
      SLOT="${1#--slot=}"
      shift
      ;;
    [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9])
      TODAY="$1"
      shift
      ;;
    *)
      echo "未知参数: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -z "$SLOT" ]]; then
  HOUR=$((10#$(date +%H)))
  if (( HOUR <= 7 )); then
    SLOT="04"
  elif (( HOUR <= 14 )); then
    SLOT="11"
  elif (( HOUR <= 20 )); then
    SLOT="18"
  else
    SLOT="22"
  fi
fi

case "$SLOT" in
  04) SLOT_LABEL="早报"; SLOT_TIME="04:00"; PUB_HOUR="04" ;;
  11) SLOT_LABEL="午报"; SLOT_TIME="11:00"; PUB_HOUR="11" ;;
  18) SLOT_LABEL="晚报"; SLOT_TIME="18:00"; PUB_HOUR="18" ;;
  22) SLOT_LABEL="夜报"; SLOT_TIME="22:00"; PUB_HOUR="22" ;;
  *)
    echo "未知档期: $SLOT（仅支持 04、11、18、22）" >&2
    exit 1
    ;;
esac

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
    echo "[$(date '+%F %T')] 已有更新任务运行中，跳过本次触发（slot=${SLOT}/${SLOT_LABEL}）"
    exit 0
  fi
  exit "$status"
fi

echo "===== [$(date '+%F %T')] Next AI 每日更新开始 ($TODAY, slot=${SLOT}/${SLOT_LABEL}, force=$FORCE) ====="

EDITION_FILE="$APP_DIR/editions/${TODAY}.json"
MARKER_FILE="$LOG_DIR/.published-${TODAY}-${SLOT}"

WORK_DIR="$LOG_DIR/work-${TODAY}-${SLOT}"
PENDING_VERSION="$WORK_DIR/editorial-pending-version"
EDITORIAL_DONE="$WORK_DIR/editorial-done"
PRE_IDS_FILE="$WORK_DIR/pre-article-ids.json"
SLOT_BATCH_FILE="$WORK_DIR/slot-batch.json"

if [[ "$FORCE" -eq 0 && -f "$MARKER_FILE" && -f "$EDITION_FILE" && ! -f "$PENDING_VERSION" ]]; then
  echo "[$(date '+%F %T')] ${TODAY} ${SLOT_LABEL}(${SLOT}:00) 已发布过（$MARKER_FILE 存在），零 Token 跳过。"
  exit 0
fi

START_TS="$(date +%s)"
CURRENT_STAGE="初始化（${SLOT_LABEL}）"
NOTIFY_ON_EXIT=1
NOTIFY_KEY="next-ai-ok-${TODAY}-${SLOT}"
if [[ "$FORCE" -eq 1 ]]; then
  NOTIFY_KEY="next-ai-ok-${TODAY}-${SLOT}-$(date +%H%M)"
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
      --slot "$SLOT" \
      --slot-label "$SLOT_LABEL" \
      --batch-file "$SLOT_BATCH_FILE" \
      --start-ts "$START_TS" \
      --log-file "$LOG_FILE" \
      --idempotency-key "$NOTIFY_KEY" \
      || echo "[$(date '+%F %T')] 警告：飞书成功通知发送失败" >&2
  else
    "$ROOT_DIR/.venv/bin/python" "$notify_script" \
      --status failed \
      --date "$TODAY" \
      --slot "$SLOT" \
      --slot-label "$SLOT_LABEL" \
      --stage "$CURRENT_STAGE" \
      --exit-code "$rc" \
      --start-ts "$START_TS" \
      --log-file "$LOG_FILE" \
      || echo "[$(date '+%F %T')] 警告：飞书失败通知发送失败" >&2
  fi
  return "$rc"
}
trap on_exit EXIT

if [[ "$FORCE" -eq 1 ]]; then
  rm -f "$EDITORIAL_DONE" "$PRE_IDS_FILE" "$PENDING_VERSION"
fi

if [[ "$FORCE" -eq 1 || ! -f "$EDITORIAL_DONE" || -f "$PENDING_VERSION" ]]; then
  mkdir -p "$WORK_DIR"

  if [[ ! -f "$PRE_IDS_FILE" ]]; then
    "$ROOT_DIR/.venv/bin/python" -c '
import json, os, sys
ed_file, out_file = sys.argv[1:]
article_ids, brief_ids = [], []
if os.path.exists(ed_file):
    d = json.load(open(ed_file, encoding="utf-8"))
    article_ids = [a.get("id") for a in (d.get("articles") or []) if a.get("id")]
    brief_ids = [b.get("id") for b in (d.get("briefs") or []) if b.get("id")]
snap = {"articleIds": article_ids, "briefIds": brief_ids}
open(out_file, "w", encoding="utf-8").write(json.dumps(snap, ensure_ascii=False, indent=2) + "\n")
print(f"Snapshotted {len(article_ids)} article IDs and {len(brief_ids)} brief IDs to {out_file}")
' "$EDITION_FILE" "$PRE_IDS_FILE"
  fi

  CURRENT_STAGE="Phase 1：拉取 RSS 候选池与近期篇目（${SLOT_LABEL}）"
  echo "[$(date '+%F %T')] [Phase 1] 本地零 Token 拉取 RSS 候选池与近期篇目（slot=${SLOT}/${SLOT_LABEL}）..."
  "$ROOT_DIR/.venv/bin/python" "$APP_DIR/scripts/fetch-candidates.py" \
    --hours 48 --limit 100 --out "$WORK_DIR/candidates.md"

  "$ROOT_DIR/.venv/bin/python" -c '
import glob, json, os, sys
ed_dir, target, pre_ids_file, out_path = sys.argv[1:]
pre_articles, pre_briefs = set(), set()
if os.path.exists(pre_ids_file):
    raw_pre = json.load(open(pre_ids_file, encoding="utf-8"))
    if isinstance(raw_pre, list):
        pre_articles = set(raw_pre)
    elif isinstance(raw_pre, dict):
        pre_articles = set(raw_pre.get("articleIds") or [])
        pre_briefs = set(raw_pre.get("briefIds") or [])
files = sorted((f for f in glob.glob(os.path.join(ed_dir, "*.json"))
                if os.path.basename(f) <= target + ".json"), reverse=True)[:4]
lines = []
for f in files:
    base = os.path.basename(f)
    d = json.load(open(f, encoding="utf-8"))
    ed = d.get("edition")
    articles = d.get("articles") or []
    briefs = d.get("briefs") or []
    if base == target + ".json":
        articles = [a for a in articles if a.get("id") in pre_articles]
        briefs = [b for b in briefs if b.get("id") in pre_briefs]
        if not articles and not briefs:
            continue
    lines.append(f"=== {ed} ===")
    for a in articles:
        aid, cat, title = a.get("id"), a.get("category"), a.get("title")
        lines.append(f"[深度] {aid} | {cat} | {title}")
    for b in briefs:
        bid, cat, title = b.get("id"), b.get("category"), b.get("title")
        lines.append(f"[简讯] {bid} | {cat} | {title}")
open(out_path, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"Wrote {len(lines)} recent title lines to {out_path}")
' "$APP_DIR/editions" "$TODAY" "$PRE_IDS_FILE" "$WORK_DIR/recent-titles.txt"

  if [[ -f "$PENDING_VERSION" ]]; then
    NEXT_VERSION="$(cat "$PENDING_VERSION")"
  else
    NEXT_VERSION="$(node -e "
      const fs = require('node:fs');
      const v = JSON.parse(fs.readFileSync('$APP_DIR/package.json', 'utf8')).version;
      const p = v.split('-')[0].split('.').map((n) => Number(n) || 0);
      while (p.length < 3) p.push(0);
      p[2] += 1;
      console.log(p.slice(0, 3).join('.'));
    ")"
    echo "$NEXT_VERSION" > "$PENDING_VERSION.tmp"
    mv "$PENDING_VERSION.tmp" "$PENDING_VERSION"
  fi

  PROMPT="$(REPO_ROOT="$ROOT_DIR" WORK_DIR="$WORK_DIR" TODAY="$TODAY" TODAY_COMPACT="$TODAY_COMPACT" \
    SLOT="$SLOT" SLOT_LABEL="$SLOT_LABEL" SLOT_TIME="$SLOT_TIME" PUB_HOUR="$PUB_HOUR" \
    NEXT_VERSION="$NEXT_VERSION" PRE_IDS_FILE="$PRE_IDS_FILE" \
    "$ROOT_DIR/.venv/bin/python" -c '
import os
from pathlib import Path
scripts = Path(os.environ["REPO_ROOT"], "ai-news-app/scripts")
styles = {
    "04": ("morning-style.md", "晨间速读"),
    "22": ("night-style.md", "睡前轻阅读"),
}
style, name = styles.get(os.environ["SLOT"], ("day-style.md", "「新智元」高冲击力科技媒体风格"))
tpl = (scripts / "daily-prompt.md").read_text("utf-8")
tpl = tpl.replace("{{STYLE_NAME}}", name).replace("{{STYLE_GUIDE}}", (scripts / style).read_text("utf-8").rstrip())
for k in ["TODAY", "TODAY_COMPACT", "SLOT", "SLOT_LABEL", "SLOT_TIME", "PUB_HOUR", "REPO_ROOT", "WORK_DIR", "NEXT_VERSION", "PRE_IDS_FILE"]:
    tpl = tpl.replace("{{" + k + "}}", os.environ[k])
print(tpl)
')"

  CURRENT_STAGE="Phase 2：无头 agy 采编（${SLOT_LABEL}）"
  echo "[$(date '+%F %T')] [Phase 2] 启动无头 agy 采编（target=${TODAY}, slot=${SLOT}/${SLOT_LABEL}, next_version=${NEXT_VERSION}）..."
  cd "$ROOT_DIR"
  edition_ready() {
    [[ -s "$EDITION_FILE" && -s "$SLOT_BATCH_FILE" && -s "$ROOT_DIR/EDITORIAL-SOURCES-${TODAY}.md" ]] &&
      grep -Fqx "## $NEXT_VERSION · $TODAY $SLOT_LABEL" "$APP_DIR/CHANGELOG.md" &&
      grep -Fq "## ${SLOT_LABEL}（${SLOT_TIME}）" "$ROOT_DIR/EDITORIAL-SOURCES-${TODAY}.md" &&
      node -e '
        const fs = require("node:fs");
        const [file, batchFile, preIdsFile, pkg, date, version] = process.argv.slice(1);
        const issue = JSON.parse(fs.readFileSync(file, "utf8"));
        const rawBatch = JSON.parse(fs.readFileSync(batchFile, "utf8"));
        const batchArticles = Array.isArray(rawBatch) ? rawBatch : rawBatch.articles;
        const batchBriefs = Array.isArray(rawBatch) ? [] : rawBatch.briefs;
        const rawPre = JSON.parse(fs.readFileSync(preIdsFile, "utf8"));
        const preArticleIds = Array.isArray(rawPre) ? rawPre : (rawPre.articleIds || []);
        const preBriefIds = Array.isArray(rawPre) ? [] : (rawPre.briefIds || []);
        const preArticleSet = new Set(preArticleIds);
        const preBriefSet = new Set(preBriefIds);
        const batchArticleIds = Array.isArray(batchArticles) ? batchArticles.map((a) => a.id) : [];
        const batchBriefIds = Array.isArray(batchBriefs) ? batchBriefs.map((b) => b.id) : [];
        const batchArticleSet = new Set(batchArticleIds);
        const batchBriefSet = new Set(batchBriefIds);
        const issueArticleIds = new Set((issue.articles || []).map((a) => a.id));
        const issueBriefIds = new Set((issue.briefs || []).map((b) => b.id));
        const articlesOk = Array.isArray(batchArticles) && batchArticles.length === 6
          && batchArticles.filter((a) => a.is_top === true).length === 1
          && batchArticleSet.size === 6
          && batchArticleIds.every((id) => typeof id === "string" && !preArticleSet.has(id))
          && preArticleIds.every((id) => issueArticleIds.has(id))
          && batchArticleIds.every((id) => issueArticleIds.has(id))
          && (issue.articles || []).length === preArticleIds.length + 6;
        const briefsOk = Array.isArray(batchBriefs) && batchBriefs.length >= 6 && batchBriefs.length <= 10
          && batchBriefSet.size === batchBriefs.length
          && batchBriefIds.every((id) => typeof id === "string" && !preBriefSet.has(id) && !batchArticleSet.has(id))
          && preBriefIds.every((id) => issueBriefIds.has(id))
          && batchBriefIds.every((id) => issueBriefIds.has(id))
          && (issue.briefs || []).length === preBriefIds.length + batchBriefs.length;
        const ok = issue.edition === date
          && JSON.parse(fs.readFileSync(pkg, "utf8")).version === version
          && articlesOk
          && briefsOk;
        process.exit(ok ? 0 : 1);
      ' "$EDITION_FILE" "$SLOT_BATCH_FILE" "$PRE_IDS_FILE" "$APP_DIR/package.json" "$TODAY" "$NEXT_VERSION" &&
      (cd "$APP_DIR" && npm run check:edition)
  }

  if agy --print "$PROMPT" --mode auto --dangerously-skip-permissions \
      --model gemini-4-hydrogen-high --print-timeout 35m && edition_ready; then
    echo "agy 采编校验通过（${SLOT_LABEL}）"
  else
    CURRENT_STAGE="Phase 2：Codex 备用采编（${SLOT_LABEL}）"
    echo "[$(date '+%F %T')] agy 退出异常或产物未通过校验，自动切换 Codex（${TODAY} ${SLOT_LABEL}）"
    "$ROOT_DIR/.venv/bin/python" "$APP_DIR/scripts/codex-editor.py" <<< "$PROMPT"
    if ! edition_ready; then
      echo "Codex 接手后期刊仍未通过校验（${SLOT_LABEL}）" >&2
      exit 1
    fi
    echo "Codex 备用采编校验通过（${SLOT_LABEL}）"
  fi
  # 采编通过后标记本档完成；若后续妙搭发布失败，补跑会跳过 Phase 1+2 直接重试发布。
  touch "$EDITORIAL_DONE"
  rm -f "$MARKER_FILE" "$PENDING_VERSION"
fi

CURRENT_STAGE="Phase 2 校验：检查期刊文件（${SLOT_LABEL}）"
if [[ ! -f "$EDITION_FILE" ]]; then
  echo "[$(date '+%F %T')] 错误：采编完成后未生成 $EDITION_FILE" >&2
  exit 1
fi

CURRENT_STAGE="Phase 3：妙搭构建与发布（${SLOT_LABEL}）"
echo "[$(date '+%F %T')] [Phase 3] 校验并发布到妙搭与 GitHub（slot=${SLOT}/${SLOT_LABEL}）..."
bash "$APP_DIR/scripts/publish-miaoda.sh" "$TODAY" --slot "$SLOT" --slot-label "$SLOT_LABEL"
echo "===== [$(date '+%F %T')] Next AI 每日更新全部完成 (${TODAY} ${SLOT_LABEL}) ====="
