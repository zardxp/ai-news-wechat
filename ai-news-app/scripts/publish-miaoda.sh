#!/usr/bin/env bash
# 将 ai-news-app 同步至标准妙搭全栈仓（app_17keb7xzvar）、构建验证并发布上线，同时备份 GitHub。
# 用法：bash ai-news-app/scripts/publish-miaoda.sh [YYYY-MM-DD] [--dry-run]
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT_DIR="$(cd "$APP_DIR/.." && pwd)"
MIAODA_DIR="/Users/xiejicong/Projects/next-ai-miaoda"
APP_ID="app_17keb7xzvar"

DATE="$(TZ=Asia/Shanghai date +%F)"
DRY_RUN=0
for arg in "$@"; do
  if [[ "$arg" == "--dry-run" ]]; then
    DRY_RUN=1
  elif [[ "$arg" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
    DATE="$arg"
  else
    echo "未知参数: $arg" >&2
    exit 1
  fi
done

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
console.log('已生成 articles.json: 最新一期', feed.edition, '共', feed.articles.length, '篇');
"

echo "=== [4/6] 全栈模板 lint 与构建验证 ==="
cd "$MIAODA_DIR"
npm run lint
python3 "$HOME/Projects/agent-hub/usage/install.py" "$APP_ID"
npm run build:prod
node -e "
const fs = require('node:fs');
const d = JSON.parse(fs.readFileSync('dist/client/data/articles.json', 'utf8'));
console.log('构建产物核验: edition=' + d.edition + ', articles=' + d.articles.length);
"

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "=== DRY RUN 完成（未提交或发布） ==="
  exit 0
fi

echo "=== [5/6] 推送妙搭 Git 并触发发布 ($APP_ID) ==="
lark-cli apps +git-credential-init --app-id "$APP_ID" --as user --format json >/dev/null
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="谢继聪" -c user.email="362488914@qq.com" \
    commit -m "自动更新 Next AI（${DATE} 期 · v${VERSION}）"
fi
git -c http.version=HTTP/1.1 -c http.postBuffer=524288000 push origin sprint/default

RELEASE_JSON="$(lark-cli apps +release-create \
  --app-id "$APP_ID" \
  --branch sprint/default \
  --apply-reason "每日自动更新 Next AI（${DATE} 期 · v${VERSION}）" \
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
    commit -m "Next AI v${VERSION}：每日自动更新 ${DATE} 期原创资讯"
fi
git push origin feature/editorial-2.0 || echo "警告：GitHub 推送失败，将在下次运行重试" >&2

mkdir -p "$ROOT_DIR/logs"
touch "$ROOT_DIR/logs/.published-${DATE}"
echo "完成：Next AI ${DATE} 期（v${VERSION}）已发布上线！"
