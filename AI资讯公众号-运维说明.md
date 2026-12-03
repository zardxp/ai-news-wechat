# AI资讯（飞书妙搭版）· 运维说明

> 本页记录 1.x 聚合版。Next AI 2.0 的内容、版本和发布入口见 [2.0 计划](NEXT-AI-2.0.md) 与 [应用说明](ai-news-app/README.md)。

## 1. 访问入口

| 项目 | 地址 |
|---|---|
| 线上站点 | https://pf7cgg38t0.doubao.link/app/app_17k2re49n4a （飞书域名：https://pf7cgg38t0.feishuapp.com/app/app_17k2re49n4a ） |
| 妙搭应用 | app_17k2re49n4a「AI资讯」 |
| 内容管理后台 | 飞书多维表格「AI资讯·内容库」 https://pf7cgg38t0.feishu.cn/base/GZwZbPvxMavWjLsLxPvcyYtunob |
| 源码 | 云主机 `/home/user/Doubao/chats/38457645579442178/ai-news-app`（前端）与 `pipeline/`（抓取脚本） |

> 线上站点要求飞书登录，访问资格由妙搭的分享范围配置管理。

## 2. 架构

```
RSS 源(12个) ──▶ pipeline/sync.py ──▶ 多维表格「文章」表 ──▶ articles.json ──▶ React 构建 ──▶ lark-cli +deploy ──▶ 妙搭线上
                      │                     ▲
                      └── 来源表 / 同步日志表 ┘   （你直接在多维表格里增删改）
```

- 前端是纯静态 React 应用（妙搭 frontend 类型），每 2 小时随数据一起重新构建发布。
- 多维表格就是后台：改表即生效（下一次同步发布后体现在网站上）。

## 3. 日常管理（在多维表格里操作）

| 想做的事 | 怎么做 |
|---|---|
| 下架某篇 | 「文章」表把该行 **状态** 改为 `下架` 或 `草稿` |
| 置顶某篇 | 勾选 **置顶** |
| 手动发一篇文章 | 「文章」表新增一行：标题、摘要、栏目、来源、原文链接、发布时间、状态=已发布 |
| 改栏目分类 | 直接改 **栏目** 下拉 |
| 新增/停用来源 | 「来源」表新增一行（名称、类型=rss、地址=RSS 链接、默认栏目、启用勾选）；停用就取消勾选 |
| 看同步情况 | 「同步日志」表：新增 / 去重跳过 / 失败 数量与说明 |
| 英文来源怎么显示 | 英文文章（OpenAI、HuggingFace、arXiv、Google 博客等）入库时自动用云主机本地模型（Qwen2.5-1.5B）翻成中文，**标题/摘要** 是中文，原文保存在 **原文标题/原文摘要** 两列；点「阅读原文」仍是英文原网页 |
| 某篇翻译不满意 | 直接改 **标题/摘要** 即可（不会被覆盖；只有未翻译过的英文内容才会被翻） |
| 手动补翻译 | `cd pipeline && python3 translate.py --backfill`（只处理仍是英文的行，约 3 秒/条） |

## 4. 自动更新

- 云主机常驻进程 `pipeline/loop.sh`：每个偶数小时 :10 执行 `run.sh`（抓取 → 写表 → 构建 → 发布）。
- 豆包定时任务「AI资讯定时同步」（ID 18319619350018）：每天 08:20 / 12:20 / 17:20 / 21:20 再跑一次 `run.sh`，作为云主机重启后的兜底。截至 08:24 它的首次运行尚未触发（可能需要你的客户端在线），可在豆包「定时任务」里查看运行记录；若长期不运行，以云主机 loop 为准。
- 两个任务从同一项目目录运行时共用文件锁，撞期时只执行一个。抓取仍会按链接和标题去重。
- 手动触发：`bash /home/user/Doubao/chats/38457645579442178/pipeline/run.sh`，日志在 `pipeline/.state/run-日期.log`。
- 云主机重启后 loop 会消失（12/01 11:37 重启过一次，已重新拉起）。恢复方法：`cd pipeline && nohup bash loop.sh >/dev/null 2>&1 &`，再手动跑一次 run.sh 补齐。检查是否在跑：`pgrep -af loop.sh`。
- GitHub 备份：妙搭确认发布成功后，`run.sh` 将生成的 `articles.json` 提交到 GitHub 私有仓库的 `main`。手动备份源码在仓库根目录执行 `bash sync_github.sh "说明"`。两个入口都要求当前分支为 `main`，推送失败后下次运行会重试。

## 5. 当前来源（可在「来源」表增删）

36氪、IT之家、量子位、InfoQ、少数派、雷锋网、极客公园、爱范儿、OpenAI News、HuggingFace Blog、arXiv cs.AI、The Verge AI、Google Antigravity 博客（英文来源入库时自动翻成中文）。blog.google / deepmind.google 的 RSS 云主机不可达，已停用。

## 6. 改版 / 二次开发

```bash
cd ai-news-app    # 从仓库根目录运行
npm ci
npm run dev        # 本地预览 http://localhost:5173
npm run lint       # 类型 + 规范检查
bash ../pipeline/run.sh   # 一键：同步 + 构建 + 发布（推荐，已内置正确的构建前缀）
# 手动发布时必须带应用路径构建，否则线上白屏：
#   MIAODA_CLIENT_BASE_PATH=/app/app_17k2re49n4a npm run build
#   MIAODA_CLIENT_BASE_PATH=/app/app_17k2re49n4a npm run preview
#   lark-cli apps +deploy --app-id app_17k2re49n4a --as user --skip-build --no-verify
lark-cli apps +release-get --app-id app_17k2re49n4a --release-id <id> --as user  # 查发布状态
```

页面在 `src/pages/`：HomePage（首页 + 栏目 Tab + 今日快讯）、ArticlePage（详情）、SearchPage、AboutPage。

一键发布依赖原云主机提供的 `lark-cli apps +deploy --skip-build`，随后用 `+release-get` 等待发布结果。超时后可用日志里的 `release_id` 继续查询。流水线回归测试从仓库根目录运行 `python3 -m unittest discover -s pipeline`，需要安装 `feedparser` 和 `python-dateutil`。

## 7. 手机端适配（2026-12-01 重做）

| 问题 | 原因 | 处理 |
|---|---|---|
| 手机上整页要**左右拖动**、右侧内容被截断 | 页面容器是 `div.flex.flex-col` 里的 `mx-auto max-w-3xl`，flex 子项遇到左右 auto margin 会变成 max-content 宽度（768px 上限），窄屏下撑到 650px 宽 | 所有页面容器改为 `w-full max-w-3xl`（首页 / 详情 / 搜索 / 关于 / 页脚），并在 `index.css` 加 `body { overflow-x: clip }` 兜底，任何页面都不再横向拖动 |
| 栏目 Tab 要横向划才能看到全部 | Tab 条用 `overflow-x-auto` 单行 | 手机上改为 `flex-wrap` 自动换行（两行内基本能放下 5 个栏目），≥640px 恢复单行横向滚动 |
| 一屏放不下只能往下滚 | 内容本身长（快讯 + 列表） | 纵向滚动是预期交互；已压缩首屏：快讯卡片字号/内边距变小、卡片间距 12px、手机端隐藏各类目条数统计，首屏能看到「快讯 3 条 + 栏目 + 第一条资讯」 |
| 刘海屏 / 全面屏安全区被挡 | `viewport-fit=cover` 但没留安全区 | 头部、Tab 吸顶位置、阅读页 iframe 高度、页脚底部都按 `env(safe-area-inset-*)` 计算 |
| 触屏上点卡片会“跳一下” | `hover:-translate-y-0.5` 在触屏也被触发 | 悬浮位移/阴影只在 ≥640px 生效，手机端改为 `active:bg-muted/40` 按压反馈 |

验收方法：DevTools 或真机 360 / 390 / 430 宽度下打开首页、搜索、关于、详情，`document.documentElement.scrollWidth === clientWidth` 即无横向溢出。

## 8. 已知限制

- **打开白屏**：2026-12-01 08:40 前的版本因本地构建未带应用路径前缀导致白屏，已修复并重新发布；若再见白屏，先清缓存重开，再确认 run.sh 里 `MIAODA_CLIENT_BASE_PATH` 没被删掉。
- **PWA「安装网页应用」**：妙搭把所有静态文件（js/css/json/png…）302 到 `lf-miaoda-compiled-static.feishucdn.com`，Service Worker 无法同源注册。可行做法（与妙搭上「拾见」「晨听」一致）：不依赖 SW，把 manifest 以 `data:` URL 内联到 index.html，图标用 base64 内嵌，`id/start_url/scope` 用带末尾斜杠的线上地址。页面加载时按当前入口的域名和应用路径设置安装地址。更换图标后，在仓库根目录运行 `python3 pipeline/pwa_manifest.py` 重生成清单（依赖 Pillow）。
- **PWA 里左缘右滑不能返回（2026-12-01 修复）**：网页版的手势是浏览器（小米浏览器等）自己实现的返回，装成 PWA 后应用以 standalone 模式运行、没有浏览器 UI，手势自然失效。现已在应用内自实现：`src/hooks/use-swipe-back.ts`（左缘 32px 起手、横滑 72px 触发、纵向滚动自动放弃，附带左侧细条反馈），只在 standalone 模式注册，避免与浏览器手势重复返回；文章页「返回」也改为真正的上一页（保留栏目与滚动位置）。调灵敏度改该文件顶部 `EDGE` / `TRIGGER` 常量即可。
  更新到手机端后若手势仍无反应：先彻底关闭 PWA 再打开；仍不行就把桌面图标删除后重新「添加到桌面」（旧版本可能被缓存）。
- **外链「回不来」（2026-12-01 修复）**：PWA 里点 `target="_blank"` 的原文链接会被开在同一个应用窗口里，没有浏览器返回键，等于卡死。现改为站内阅读页 `/read/:id`（`src/pages/ReaderPage`）：整屏 iframe 内嵌原文，顶部固定「返回 / 来源 / 在浏览器打开」，左缘还有一条 32px 的透明感应带承接滑动返回（iframe 内的触摸不会冒泡到外层，必须靠这条带子）。`NON_EMBED` 里的域名（theverge / openai / huggingface / arxiv / x / youtube / 微信）明确禁止内嵌，直接显示「去浏览器阅读」卡片。iframe 8 秒未加载完会浮出「重试 / 去浏览器」。跳外部浏览器前会先 `history.pushState` 压一条记录，万一被开在同窗口，系统返回键也能回到本页。
- **外链「回不来」（2026-12-02 二次修复）**：上一版把 `window.open(url,'_blank','noopener,noreferrer')` 的返回值当「是否被拦截」的判断依据，但 features 里带 `noopener` 时规范规定返回 `null`，于是每次点「在浏览器打开」都会再执行 `location.assign(url)`，把应用自身顶成外部页面，WebView 里没有返回键就卡死。现在统一走 `src/lib/open-external.ts` 的 `handleExternal()`：只用 `window.open` 开新窗口，被拦截就复制链接并弹提示，**任何情况下都不导航当前文档**；关于页来源链接、页脚「飞书妙搭」也一并改走该入口，不再用裸 `target="_blank"`。
- **应用内唤不起浏览器（2026-12-02）**：飞书/豆包的应用内 WebView 会拦截 `window.open`，弹出的不是浏览器而是空白窗口或被直接忽略，所以「在浏览器打开」在应用里天然不可靠。现策略：点击先用点击手势把链接写进剪贴板，再尝试开新窗口，并弹出提示「链接已复制，粘贴到浏览器即可打开」；阅读页把原文 URL 以可选中的真链接展示，长按可直接调系统菜单「在浏览器中打开」。**注意：任何情况下都不再 `location.assign` 外链**，所以不会再出现点一下应用被顶掉、回不来的情况。
- 免费版应用带妙搭水印，去水印 / 自定义域名需付费版。
- 分类基于关键词规则，个别文章分类可能不准，可在表格里手动改。
- 「AI工具教程与测评」栏目来源偏少，建议在「来源」表补充相关 RSS。
- 摘要直接取来源的 description（≤120 字），未做 AI 改写，以避免消耗额度。
