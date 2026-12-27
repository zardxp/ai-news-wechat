#!/usr/bin/env bash
# 将 ai-news-app 同步至标准妙搭全栈仓（app_17keb7xzvar）、构建验证并发布上线，同时备份 GitHub。
# 用法：bash ai-news-app/scripts/publish-miaoda.sh [YYYY-MM-DD] [--slot 04|11|18|22] [--slot-label 早报|午报|晚报|夜报] [--dry-run]
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "$APP_DIR/.." && pwd)"
MIAODA_DIR="/Users/xiejicong/Projects/next-ai-miaoda"
APP_ID="app_17keb7xzvar"

DATE="$(TZ=Asia/Shanghai date +%F)"
DRY_RUN=0
SLOT=""
SLOT_LABEL=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run)
      DRY_RUN=1
      shift
      ;;
    --slot)
      if [[ $# -lt 2 ]]; then
        echo "缺少 --slot 参数值" >&2
        exit 1
      fi
      SLOT="$2"
      shift 2
      ;;
    --slot=*)
      SLOT="${1#--slot=}"
      shift
      ;;
    --slot-label)
      if [[ $# -lt 2 ]]; then
        echo "缺少 --slot-label 参数值" >&2
        exit 1
      fi
      SLOT_LABEL="$2"
      shift 2
      ;;
    --slot-label=*)
      SLOT_LABEL="${1#--slot-label=}"
      shift
      ;;
    [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9])
      DATE="$1"
      shift
      ;;
    *)
      echo "未知参数: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -n "$SLOT" ]]; then
  case "$SLOT" in
    04) SLOT_LABEL="${SLOT_LABEL:-早报}" ;;
    11) SLOT_LABEL="${SLOT_LABEL:-午报}" ;;
    18) SLOT_LABEL="${SLOT_LABEL:-晚报}" ;;
    22) SLOT_LABEL="${SLOT_LABEL:-夜报}" ;;
    *)
      echo "未知档期: $SLOT（仅支持 04、11、18、22）" >&2
      exit 1
      ;;
  esac
fi

if [[ ! -d "$MIAODA_DIR/.git" ]]; then
  echo "缺少妙搭常驻仓库: $MIAODA_DIR" >&2
  exit 1
fi

echo "=== [1/6] 校验 ai-news-app ($DATE) ==="
cd "$APP_DIR"
npm run check:edition
npm run lint
VERSION="$(node -e "console.log(JSON.parse(require('fs').readFileSync('package.json','utf8')).version)")"
echo "当前版本: v$VERSION"

echo "=== [2/6] 同步前端源码与静态资源到 $MIAODA_DIR ==="
# 先对齐妙搭远端：有人直接在妙搭仓库发过版（如 2026-12-13 的 v2.1.6 界面改动）时，
# 本地落后会导致 push 被拒；若远端改了 client/src 而源仓库没跟上，rsync 会把改动覆盖回退，必须停下。
if [[ "$DRY_RUN" -eq 0 ]]; then
  lark-cli apps +git-credential-init --app-id "$APP_ID" --as user --format json >/dev/null
  git -C "$MIAODA_DIR" fetch -q origin sprint/default
  LOCAL_HEAD="$(git -C "$MIAODA_DIR" rev-parse HEAD)"
  REMOTE_HEAD="$(git -C "$MIAODA_DIR" rev-parse FETCH_HEAD)"
  if [[ "$LOCAL_HEAD" != "$REMOTE_HEAD" ]]; then
    if ! git -C "$MIAODA_DIR" merge-base --is-ancestor "$LOCAL_HEAD" "$REMOTE_HEAD"; then
      echo "妙搭仓库本地有未上线提交且与远端分叉，请人工核对 $MIAODA_DIR" >&2
      exit 1
    fi
    # 远端的人工发版提交（非“自动更新 Next AI”）若改了界面源码，源仓库必须已有同名提交，
    # 否则下面的 rsync 会把线上界面改动覆盖回退。
    MISSING=""
    while IFS=$'\t' read -r sha subject; do
      [[ -z "$sha" || "$subject" == 自动更新\ Next\ AI* ]] && continue
      git -C "$MIAODA_DIR" diff --quiet "$sha^" "$sha" -- client/src ':!client/src/CHANGELOG.md' && continue
      git -C "$ROOT_DIR" log --format=%s | grep -Fxq "$subject" || MISSING+="  $sha $subject"$'\n'
    done < <(git -C "$MIAODA_DIR" log --format=$'%h\t%s' "$LOCAL_HEAD..$REMOTE_HEAD")
    if [[ -n "$MISSING" ]]; then
      echo "妙搭远端有源仓库没有的界面改动，继续发布会回退它们，已停止：" >&2
      printf '%s' "$MISSING" >&2
      exit 1
    fi
    git -C "$MIAODA_DIR" merge -q --ff-only FETCH_HEAD
    echo "已对齐妙搭远端到 $(git -C "$MIAODA_DIR" rev-parse --short HEAD)"
  fi
fi
rsync -av --delete "$APP_DIR/src/" "$MIAODA_DIR/client/src/" >/dev/null
rsync -av --delete "$APP_DIR/public/" "$MIAODA_DIR/client/public/" >/dev/null
cp "$APP_DIR/CHANGELOG.md" "$MIAODA_DIR/client/src/CHANGELOG.md"

echo "=== [3/6] 适配全栈模板并生成 articles.json ==="
node --input-type=module -e "
import fs from 'node:fs';
import path from 'node:path';
import { loadEditions } from '$APP_DIR/scripts/edition-feed.mjs';

const miaoda = '$MIAODA_DIR';
const version = '$VERSION';

const patch = (rel, fn) => {
  const p = path.join(miaoda, rel);
  const before = fs.readFileSync(p, 'utf8');
  const after = fn(before);
  if (after === before) {
    throw new Error('适配未命中任何变更: ' + rel);
  }
  fs.writeFileSync(p, after, 'utf8');
};

patch('client/src/index.tsx', (s) => {
  let out = s.replace(
    \"import { ErrorFallback } from '@/components/ErrorFallback';\",
    \"import { AppContainer } from '@lark-apaas/client-toolkit/components/AppContainer';\\nimport { ErrorFallback } from '@/components/ErrorFallback';\"
  );
  out = out.replace(
    \"const basePath = import.meta.env.MIAODA_CLIENT_BASE_PATH || '/';\",
    \"const basePath = process.env.CLIENT_BASE_PATH || import.meta.env.MIAODA_CLIENT_BASE_PATH || '/';\"
  );
  out = out.replace(
    '<ErrorBoundary FallbackComponent={ErrorFallback}>\\n        <App />\\n      </ErrorBoundary>',
    '<AppContainer defaultTheme=\"light\">\\n        <ErrorBoundary FallbackComponent={ErrorFallback}>\\n          <App />\\n        </ErrorBoundary>\\n      </AppContainer>'
  );
  return out;
});

patch('client/src/lib/data.ts', (s) =>
  s.replace(
    \"const BASE_PATH = import.meta.env.MIAODA_CLIENT_BASE_PATH ?? '/';\",
    \"const BASE_PATH = process.env.CLIENT_BASE_PATH || import.meta.env.MIAODA_CLIENT_BASE_PATH || '/';\"
  )
);

patch('client/src/components/shared/SiteFooter.tsx', (s) => {
  let out = s.replace(\"import packageInfo from '../../../package.json';\\n\\n\", '');
  out = out.replace(
    'v{packageInfo.version}',
    'v' + version
  );
  return out;
});

patch('client/src/pages/ChangelogPage/ChangelogPage.tsx', (s) =>
  s.replace('../../../CHANGELOG.md?raw', '../../CHANGELOG.md?raw')
);

patch('client/src/pages/HomePage/HomePage.tsx', (s) =>
  s
    .replace(
      'Object.hasOwn(SLUG_TO_CATEGORY, cat)',
      'Object.prototype.hasOwnProperty.call(SLUG_TO_CATEGORY, cat)'
    )
    .replace(
      \"feed?.edition.replaceAll('-', '') ?? ''\",
      \"(feed?.edition ?? '').split('-').join('')\"
    )
);

const appIndex = fs.readFileSync('$APP_DIR/index.html', 'utf8');
const manifestMatch = appIndex.match(/<link\s+rel=\"manifest\"\s+href=\"([^\"]+)\"/);
if (!manifestMatch) {
  throw new Error('未在 ai-news-app/index.html 中找到 manifest link');
}
const miaodaIndexPath = path.join(miaoda, 'client/index.html');
const miaodaIndexBefore = fs.readFileSync(miaodaIndexPath, 'utf8');
const miaodaManifestRe = /(<link\s+rel=\"manifest\"\s+href=\")([^\"]+)(\")/;
if (!miaodaManifestRe.test(miaodaIndexBefore)) {
  throw new Error('未在 client/index.html 中找到 manifest link');
}
const miaodaIndexAfter = miaodaIndexBefore.replace(miaodaManifestRe, (_, p1, _href, p3) => p1 + manifestMatch[1] + p3);
if (miaodaIndexAfter !== miaodaIndexBefore) {
  fs.writeFileSync(miaodaIndexPath, miaodaIndexAfter, 'utf8');
}

const feed = loadEditions();
fs.mkdirSync(path.join(miaoda, 'client/public/data'), { recursive: true });
fs.writeFileSync(path.join(miaoda, 'client/public/data/articles.json'), JSON.stringify(feed));
console.log('已生成 articles.json: 最新一期', feed.edition, '共', feed.articles.length, '篇深度,', (feed.briefs || []).length, '条简讯');
"

echo "=== [4/6] 全栈模板 lint 与构建验证 ==="
cd "$MIAODA_DIR"
npm run lint
python3 "$HOME/Projects/agent-hub/usage/install.py" "$APP_ID"
npm run build:prod
node -e "
const fs = require('node:fs');
const d = JSON.parse(fs.readFileSync('dist/client/data/articles.json', 'utf8'));
console.log('构建产物核验: edition=' + d.edition + ', articles=' + d.articles.length + ', briefs=' + (d.briefs || []).length);
"

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "=== DRY RUN 完成（未提交或发布） ==="
  exit 0
fi

if [[ -n "$SLOT" ]]; then
  MIAODA_COMMIT_MSG="自动更新 Next AI（${DATE} ${SLOT_LABEL} · v${VERSION}）"
  RELEASE_REASON="定时自动更新 Next AI（${DATE} ${SLOT_LABEL} · v${VERSION}）"
  GH_COMMIT_MSG="Next AI v${VERSION}：定时更新 ${DATE} ${SLOT_LABEL}原创资讯"
  MARKER_FILE="$ROOT_DIR/logs/.published-${DATE}-${SLOT}"
else
  MIAODA_COMMIT_MSG="自动更新 Next AI（${DATE} 期 · v${VERSION}）"
  RELEASE_REASON="每日自动更新 Next AI（${DATE} 期 · v${VERSION}）"
  GH_COMMIT_MSG="Next AI v${VERSION}：每日自动更新 ${DATE} 期原创资讯"
  MARKER_FILE="$ROOT_DIR/logs/.published-${DATE}"
fi

echo "=== [5/6] 推送妙搭 Git 并触发发布 ($APP_ID) ==="
lark-cli apps +git-credential-init --app-id "$APP_ID" --as user --format json >/dev/null
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="谢继聪" -c user.email="362488914@qq.com" \
    commit -m "$MIAODA_COMMIT_MSG"
fi
git -c http.version=HTTP/1.1 -c http.postBuffer=524288000 push origin sprint/default

RELEASE_JSON="$(lark-cli apps +release-create \
  --app-id "$APP_ID" \
  --branch sprint/default \
  --apply-reason "$RELEASE_REASON" \
  --as user --format json)"
RELEASE_ID="$(node -e "const r = JSON.parse(process.argv[1]); if (!r.ok || !r.data?.release_id) process.exit(1); console.log(r.data.release_id);" "$RELEASE_JSON")"
echo "已提交发布单: $RELEASE_ID"

STATUS=""
for attempt in $(seq 1 15); do
  GET_JSON="$(lark-cli apps +release-get --app-id "$APP_ID" --release-id "$RELEASE_ID" --as user --format json)"
  STATUS="$(node -e "const r = JSON.parse(process.argv[1]); console.log(r.data?.status || '');" "$GET_JSON")"
  echo "  [${attempt}/15] 发布状态: $STATUS"
  if [[ "$STATUS" == "finished" ]]; then
    break
  elif [[ "$STATUS" == "failed" ]]; then
    echo "发布失败: $GET_JSON" >&2
    exit 1
  fi
  if (( attempt < 15 )); then
    sleep 20
  fi
done

if [[ "$STATUS" != "finished" ]]; then
  echo "等待发布超时（release_id=${RELEASE_ID}, status=${STATUS}）" >&2
  exit 1
fi

echo "=== [6/6] 同步源码至 GitHub ==="
cd "$ROOT_DIR"
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="谢继聪" -c user.email="362488914@qq.com" \
    commit -m "$GH_COMMIT_MSG"
fi
git push origin feature/editorial-2.0 || echo "警告：GitHub 推送失败，将在下次运行重试" >&2

mkdir -p "$ROOT_DIR/logs"
touch "$MARKER_FILE"
if [[ -n "$SLOT" ]]; then
  echo "完成：Next AI ${DATE} ${SLOT_LABEL}（v${VERSION}）已发布上线！"
else
  echo "完成：Next AI ${DATE} 期（v${VERSION}）已发布上线！"
fi
