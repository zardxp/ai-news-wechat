#!/usr/bin/env bash
# 将 AI资讯公众号 源码同步到 GitHub（zardxp/ai-news-wechat）
# 用法：bash sync_github.sh ["可选的提交说明"]
set -euo pipefail

REPO_DIR="/home/user/Doubao/chats/38457645579442178"
BRANCH="main"
cd "$REPO_DIR"

git add -A
if git diff --cached --quiet; then
  echo "[$(date '+%F %T')] 无变更，无需同步"
  exit 0
fi

MSG="${1:-自动同步：$(date '+%Y-%m-%d %H:%M') 更新}"
git commit -q -m "$MSG"
git push origin "$BRANCH"
echo "[$(date '+%F %T')] 已推送到 GitHub：$(git log --oneline -1)"
