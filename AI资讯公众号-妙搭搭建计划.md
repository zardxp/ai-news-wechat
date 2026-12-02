# AI资讯公众号 · 飞书妙搭搭建计划（云端开发 + CLI 同步版）

> 目标：在飞书妙搭上发布一个「公众号风格」的 AI 资讯站（纯网页版），内容自动抓取聚合全网 AI 资讯，四个栏目：大模型/产品动态、AI工具教程与测评、开源项目与论文、行业融资与政策。
> 策略：**代码在云端主机写好、本地跑通，再用妙搭官方 CLI 同步到平台并发布，不消耗妙搭 AI 额度。**

## 一、平台要点（调研结论）

| 事项 | 结论 |
|---|---|
| 官方 CLI | `@lark-apaas/miaoda-cli`（npm，v0.1.45）：`app init`（按模板初始化）、`file upload/ls`（同步代码）、`db`（执行 SQL、查表结构、导入导出）、`app`（元数据、平台同步、源码导出）、`observability`（线上日志） |
| 全栈模板 | `@lark-apaas/coding-template-nestjs-react-fullstack`：前端 React + Vite + Tailwind，后端 NestJS；`PlatformModule` 自带 Config / Logger / HTTP 客户端 / **DataPaas 数据库连接** / 认证 / CSRF / 用户上下文 |
| 本地开发 | `npm run dev:local` 连妙搭沙箱运行（需平台下发的 `.env.local`：`SANDBOX_PUBLIC_URL`、`FORCE_AUTHN_PREVIEW_SESSION_ID`、`SUDA_WEBUSER`、`CLIENT_BASE_PATH`） |
| 额度 | AI 对话才计费（每轮 5 点 + 模型费）；空白建应用、上传代码、发布不走 AI |
| 发布 | 网页端「发布版本」→ 企业管理员审核（租户规则）→ 上线；可配置公开访问免登录 |
| 兜底 | CLI 不可用时，走「导入新建应用 → ZIP 压缩包」上传整个项目 |

## 二、技术方案

### 2.1 架构

```
妙搭应用（NestJS + React）
├── client/   React SPA：首页 / 栏目 / 详情 / 搜索 / 关于 / 管理后台
└── server/   NestJS
    ├── articles / sources / sync-logs / settings 模块（REST API）
    ├── sync 服务：拉取 RSS/API → 去重 → 分类 → 入库
    └── /api/sync?token=…  供外部定时器触发（可选）
PostgreSQL（妙搭 DataPaas）
```

### 2.2 页面（手机优先）

**前台**：首页（品牌栏 + 搜索、今日快讯焦点卡、四栏目 Tab、卡片流、加载更多）· 详情页（AI 摘要要点、正文摘要、阅读原文、相关阅读、收藏/复制链接）· 栏目页 · 搜索页 · 关于页（来源列表 + 版权声明）
**后台 `/admin`**（管理员登录）：文章增删改 / 上下架 / 置顶 · 来源管理 · 「立即同步」+ 同步日志 · 站点设置

### 2.3 数据模型（PostgreSQL）

| 表 | 字段 |
|---|---|
| articles | id, title, summary, content, category(4 枚举), source_id, source_name, url, cover_img, published_at, created_at, status, is_top, view_count, fav_count, content_hash(唯一索引) |
| sources | id, name, type(rss/api/manual), feed_url, category_default, enabled, last_sync_at, last_error |
| sync_logs | id, started_at, finished_at, added, skipped_dup, failed, message |
| settings | key, value |

### 2.4 自动抓取链路

1. 触发：NestJS 内置定时（`@nestjs/schedule`，每 2 小时）；若运行环境不支持常驻定时，则用豆包云端定时任务调用 `/api/sync`（带密钥），零妙搭额度；后台「立即同步」按钮兜底
2. 拉取：HTTP 客户端逐个请求启用的 RSS / 开放 API（中文：36氪、IT之家、机器之心、量子位、InfoQ；英文：OpenAI、Google AI、Meta AI、HuggingFace、arXiv、TechCrunch AI；融资政策：公开新闻源）
3. 处理：标题归一化 + URL + `content_hash` 三重去重 → 关键词规则分类到 4 栏目 → 生成 ≤120 字摘要（优先用源 description；不足时用豆包/即梦插件或简单抽取）
4. 入库：写 `articles`（已发布）+ `sync_logs`；多源同事件合并保留 1 条
5. 版权：只存标题 + 摘要 + 来源 + 原文链接

## 三、执行步骤

| 阶段 | 内容 | 需要 |
|---|---|---|
| 0 平台准备 | 浏览器打开 miaoda.feishu.cn → **你登录飞书** → 「从空白开始新建应用」建一个空应用 → 拿到 app_id 和 `.env.local` 参数 → 确认租户是否开启「发布需审核」 | 用户登录 |
| 1 环境搭建 | 云端安装 `miaoda-cli` → `miaoda app init --template nestjs-react-fullstack` → `npm run dev:local` 连通沙箱 → 用 `miaoda db` 建 4 张表 | 我 |
| 2 开发 | 按模板结构写后端模块 + 抓取服务 + 前台页面 + 后台 → `lint` / `type:check` 通过 → 本地联调 | 我 |
| 3 同步与验收 | `miaoda file upload` 同步 → 预览环境逐项跑验收清单（截图）→ 修问题 | 我 |
| 4 发布 | 你确认 → 网页端「发布版本」→（如需）管理员审核 → 获取公网链接 → 配置公开访问 | 用户确认 |
| 5 收尾 | 启用定时同步（内置或豆包定时任务）→ 输出运维说明 | 我 |

## 四、验收标准

- [ ] 四个栏目数据可区分，Tab 切换与栏目筛选正确
- [ ] 每条资讯含标题、摘要、来源、时间、栏目标签、原文链接，可跳转
- [ ] 24 小时内同一新闻不重复；多源同事件只保留 1 条
- [ ] 后台可登录，能增删改文章、上下架、增删来源、触发同步并看到日志
- [ ] 定时同步按配置运行，日志可查
- [ ] 手机端优先，桌面端正常；标题 / 描述符合 SEO
- [ ] 发布后链接可匿名访问，首屏 3 秒内可见内容
- [ ] 版权：仅摘要与来源，正文跳转原文
- [ ] 整个过程妙搭 AI 额度消耗为 0（或仅建应用时的极少消耗）

## 五、风险与对策

| 风险 | 对策 |
|---|---|
| CLI 鉴权方式未明 | 阶段 1 首先验证；不通则走 ZIP 导入 |
| 模板 SDK 版本变动快（周更） | `app init` 后锁定版本，不再 `upgrade` |
| 运行环境不能常驻定时 / 不能出网 | 改用豆包云端定时任务调 `/api/sync`；源不可达则替换 |
| 发布需管理员审核 | 阶段 0 确认审核流程，预留等待时间 |
| 应用默认需登录 | 发布时配置公开访问，后台单独走管理员登录 |
| 免费版水印 / 自定义域名 | 上线前确认是否购买 |

## 六、交付物

1. 妙搭应用公网链接（已发布）
2. 完整源码（云端项目目录，可随时再同步）
3. 自动更新链路 + `AI资讯公众号-运维说明.md`
