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

每期新增一份 `editions/YYYY-MM-DD.json`，保留历期稿件、简讯（`briefs`）和图片。栏目插图存于 `public/covers/`。作者按栏目提交深度文章（标题、导语、正文、图解、核验来源名称）与高频 AI 简讯（`id`、`title`、`summary`、`category`、`published_at`、`tags`、可选 `highlight`、`sources`）。修订文章时可填写 `updated_at`，保留原有文章 ID 和 `published_at`。每期附一份 GitHub 核验记录。

### 省流采编与每日定时发布

- `../.venv/bin/python scripts/fetch-candidates.py --hours 48 --limit 100`：本地三级分层拉取并去重全球御三家与主流大模型官方 RSS/HN 候选池（含并发限流与 503/429 退避重试）。
- `node scripts/assemble-edition.mjs [--merge] [--base-ids <pre-ids.json>] [--save-batch <slot-batch.json>] <YYYY-MM-DD> <batch1.json> ...`：汇总分批深度稿件与 `briefs` 简讯生成期刊归档。
- `../.venv/bin/python scripts/generate-covers.py editions/<YYYY-MM-DD>.json --skip-existing`：对未单独生图的文章按栏目色系与文章 ID 参数化生成 `1200×675` WebP 专属封面并校验尺寸。
- `bash scripts/publish-miaoda.sh [YYYY-MM-DD] [--dry-run]`：将前端源码与期刊归档同步至常驻妙搭仓 `/Users/xiejicong/Projects/next-ai-miaoda`（`app_17keb7xzvar`）、校验构建并发布上线，同时备份 GitHub。
- `bash scripts/daily-update.sh [--force] [--slot 04|11|18|22] [YYYY-MM-DD]`：本机 macOS `launchd` 定时任务（`~/Library/LaunchAgents/com.ziyunxuan.next-ai-daily.plist`）每日 **04:00（早报）、11:00（午报）、18:00（晚报）、22:00（夜报）** 触发（各 **+30 分钟**幂等补跑），**不设阅读时长限制**，每档增量采编 **6 篇深度原创（1 篇置顶头条 + 5 篇精读）+ 8 条精选 AI 简讯（允许 6–10 条）**（全天合计约 **24 篇深度 + 32 条简讯**），并通过 `--merge` 合并进当日 `editions/YYYY-MM-DD.json`。遇到账号错误、超时或当期校验失败时，同一轮自动改用已登录的 Codex CLI 接手，通过校验后继续构建与发布。

运行 `npm run check:edition` 检查所有期刊的结构、文章 ID、站外链接和本地插图，再运行 `npm run lint` 和 `npm run build`。构建会从全部期刊生成 `data/articles.json`。

妙搭构建需要正确的应用路由前缀。要在本地预览同一份产物，可运行以下命令。

```bash
MIAODA_CLIENT_BASE_PATH=/app/app_17keb7xzvar npm run build
MIAODA_CLIENT_BASE_PATH=/app/app_17keb7xzvar npm run preview
```

经审核的稿件在原妙搭云主机上可以通过 `bash pipeline/run.sh --publish` 发布。此命令从仓库根目录运行。旧版 RSS 导出写入 `pipeline/.state/legacy-export/`。上线切换时需要停掉原聚合定时任务。

## 早晚阅读与设备同步

04 档使用 `morning-style.md`（先结论后依据），22 档使用 `night-style.md`（平实克制），11 与 18 档沿用 `day-style.md`。**全部档期均已取消 30 分钟阅读时长上限**，前端仅保留预计阅读分钟数作为参考展示，不限制实际阅读与篇幅。夜间打开夜报默认暗色，可手动切换。

统计记录前台可见的首页简讯与文章页，每五秒存储，静置 3 分钟暂停，按北京时间分日。统计页可导出 JSON，在其他设备导入。每设备、每天、每篇分别保留最大累计时长，再跨设备相加。不同设备同时阅读会分别计时。断开后保留已合并数据。切勿与其他人共用浏览器配置或配对码。

### 可选自动同步
- 在可信服务器以单个 Node 22+ 进程运行 node scripts/reading-sync.mjs。设置 SYNC_DIR 为仓库外私有持久目录，SYNC_ORIGINS 为允许的前端源（含 https://，无路径，多个用逗号分隔），SYNC_KEYS 为每位读者独立的随机密钥（逗号分隔）。每个密钥用 openssl rand -hex 32 生成，不提交到 Git。
- HTTPS 反代 /reading-sync 到 127.0.0.1:8787/reading-sync，允许 OPTIONS 和 POST，禁用请求体与授权头日志。存储为明文，仅授权服务管理员访问。妙搭前端发布不会部署该进程。
- 在个人设备统计页输入同一配对码，格式为 HTTPS 接口完整地址后跟 # 和个人密钥。配对码保存在当前浏览器。连接时合并本机已有数据，回前台、重新联网及前台每分钟同步。撤销服务端密钥可停止该组所有设备访问。文件与服务每组数据上限 4 MB。
- node --test scripts/reading.test.mjs 验证计时、估算和合并。
