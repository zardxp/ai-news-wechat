# Next AI

Next AI 是 AI 资讯日刊。试刊版本与更新记录见 [更新日志](CHANGELOG.md)，采编与版本计划见 [2.0 计划](../NEXT-AI-2.0.md)。

## 本地预览

在本目录执行以下命令。

```bash
npm ci
npm run dev
```

浏览器打开 Vite 输出的地址。首页按更新日期从新到旧查看历期文章，支持按日期筛选、五大板块（大模型头条 / Agent实战 / 硬核论文 / 硅谷大咖 / 算力风向）、焦点阵营（OpenAI / Claude / Gemini / Grok / 开源与国产）、正文搜索和版本更新日志。

## 内容与构建

每期新增一份 `editions/YYYY-MM-DD.json`，保留历期稿件和图片。栏目插图存于 `public/covers/`。作者按栏目提交标题、导语、正文、图解（支持原生结构化 `section.charts` 或本地文内图 `section.images`）和核验来源名称。修订文章时可填写 `updated_at`，保留原有文章 ID 和 `published_at`。每期附一份 GitHub 核验记录。

### 省流采编与每日定时发布

- `../.venv/bin/python scripts/fetch-candidates.py --hours 72`：本地三级分层拉取并去重全球御三家与主流大模型官方 RSS/HN 候选池。
- `node scripts/assemble-edition.mjs <YYYY-MM-DD> <batch1.json> ...`：汇总分批稿件生成期刊归档。
- `../.venv/bin/python scripts/generate-covers.py editions/<YYYY-MM-DD>.json --skip-existing`：对未单独生图的文章按栏目色系与文章 ID 参数化生成 `1200×675` WebP 专属封面并校验尺寸。
- `bash scripts/publish-miaoda.sh [YYYY-MM-DD] [--dry-run]`：将前端源码与期刊归档同步至常驻妙搭仓 `/Users/xiejicong/Projects/next-ai-miaoda`（`app_17keb7xzvar`）、校验构建并发布上线，同时备份 GitHub。
- `bash scripts/daily-update.sh [--force] [--slot 04|11|18|22] [YYYY-MM-DD]`：本机 macOS `launchd` 定时任务（`~/Library/LaunchAgents/com.ziyunxuan.next-ai-daily.plist`）每日 **04:00（早报）、11:00（午报）、18:00（晚报）、22:00（夜报）** 触发（各 **+30 分钟**幂等补跑），每档增量采编 **4 篇**（1 篇置顶头条 + 3 篇精读，全天约 16 篇）并通过 `--merge` 合并进当日 `editions/YYYY-MM-DD.json`。遇到账号错误、超时或当期校验失败时，同一轮自动改用已登录的 Codex CLI 接手，通过校验后继续构建与发布。

运行 `npm run check:edition` 检查所有期刊的结构、文章 ID、站外链接和本地插图，再运行 `npm run lint` 和 `npm run build`。构建会从全部期刊生成 `data/articles.json`。

妙搭构建需要正确的应用路由前缀。要在本地预览同一份产物，可运行以下命令。

```bash
MIAODA_CLIENT_BASE_PATH=/app/app_17keb7xzvar npm run build
MIAODA_CLIENT_BASE_PATH=/app/app_17keb7xzvar npm run preview
```

经审核的稿件在原妙搭云主机上可以通过 `bash pipeline/run.sh --publish` 发布。此命令从仓库根目录运行。旧版 RSS 导出写入 `pipeline/.state/legacy-export/`。上线切换时需要停掉原聚合定时任务。

## 睡前轻读和统计

四档共用 daily-prompt.md 的核验、合并和发布要求。仅 22 档使用 night-style.md，其他三档使用 day-style.md。夜报保留四篇，置顶稿约两分钟，另三篇各约一至两分钟。按发布时间的北京时间小时识别夜报，22:00 至次日 06:00 打开夜报默认使用夜间模式。所有文章可手动切换。

统计仅记录当前浏览器中获得焦点的文章页。每五秒保存，切换页面时结算，静置 90 秒后暂停。连续天数在今天还未阅读时从昨天回算。清理站点数据会清除记录。运行 node --test scripts/reading.test.mjs 验证时间边界与汇总。
