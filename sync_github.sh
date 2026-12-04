#!/usr/bin/env bash
# 将 AI资讯公众号源码同步到 GitHub：bash sync_github.sh ["可选的提交说明"]
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$REPO_DIR"

if [ "$(git branch --show-current)" != main ]; then
  echo "GitHub 备份需要在 main 分支运行" >&2
  exit 1
fi

editions="ai-news-app/editions"
if [ "${1:-}" = --articles-only ]; then
  shift
  msg="${1:-资讯数据同步：$(date '+%Y-%m-%d %H:%M')}"
  git add -- "$editions"
  if ! git diff --cached --quiet -- "$editions"; then
    git commit -q --only -m "$msg" -- "$editions"
  fi
else
  msg="${1:-自动同步：$(date '+%Y-%m-%d %H:%M') 更新}"
  git add -A
  if ! git diff --cached --quiet; then
    git commit -q -m "$msg"
  fi
fi

# 即使本次没有新提交，也要重试之前失败的推送。
git push origin HEAD:refs/heads/main
echo "[$(date '+%F %T')] GitHub 已同步：$(git log --oneline -1)"
