# Next AI (`ai-news-wechat`)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Next AI** 是一个面向中文读者的前沿 AI 资讯日刊与自动化采编发布系统。项目包含基于 React + TypeScript + Vite 构建的移动端优先 Web/PWA 阅读应用，以及覆盖「候选拉取 → AI 采编与自动兜底 → 封面生成 → 质量校验 → 定时发布」的完整自动化流水线。

---

## 核心特性

- **每日四档分场景阅读**：支持 `04:00` 早报（晨间速读）、`11:00` 午报、`18:00` 晚报、`22:00` 夜报（睡前轻阅读，夜间默认暗色主题），并内置早/晚报阅读时长预算控制。
- **五大内容板块与阵营筛选**：覆盖**大模型头条**、**Agent 实战**、**硬核论文**、**硅谷大咖**、**算力风向**五大板块，支持按日期、焦点阵营（OpenAI / Claude / Gemini / Grok / 开源与国产）与全文关键词检索。
- **分层采编与自动校验流水线**：
  - 零 Token 分层抓取全球主流 AI 实验室与技术社区 RSS / Hacker News 候选池；
  - 支持 AI 自动化采编与 Codex CLI 备用接手；
  - 基于文章 ID 与栏目色系参数化生成 `1200×675` WebP 专属封面图；
  - 内置结构校验、跨期去重检测与阅读时长预算检查，每期保留可复查的原始信源记录（`EDITORIAL-SOURCES-YYYY-MM-DD.md`）。
- **本地阅读统计与可选多设备同步**：阅读数据默认仅存储在本地浏览器，支持 JSON 导入导出；也可通过独立部署的 `reading-sync.mjs` 服务实现端到端配对同步。
- **移动端优先与 PWA 体验**：针对窄屏与全面屏安全区优化，支持 PWA 安装与独立窗口左缘右滑返回手势。

---

## 目录结构

```text
ai-news-wechat/
├── ai-news-app/                  # Next AI 前端阅读应用与采编工具链
│   ├── src/                      # React 19 + TypeScript + Tailwind CSS 4 源码
│   ├── editions/                 # 按日归档的原创期刊数据（YYYY-MM-DD.json）
│   ├── public/                   # 静态资源、文章封面图、文内插图与 PWA 图标
│   ├── scripts/                  # 候选抓取、封面生成、期刊组装、校验与同步脚本
│   ├── README.md                 # 应用详细开发、采编与多设备同步说明
│   └── CHANGELOG.md              # 版本更新日志
├── pipeline/                     # 1.x RSS 聚合同步、本地 Qwen2.5 翻译与测试脚本
├── EDITORIAL-SOURCES-*.md        # 每日原创资讯原始信源核验记录
├── NEXT-AI-2.0.md                # Next AI 2.0 产品定位与编辑规范
├── AI资讯公众号-运维说明.md       # 1.x 聚合版架构与历史运维记录
├── AI资讯公众号-妙搭搭建计划.md   # 初期平台调研与搭建方案
├── sync_github.sh                # GitHub 自动备份脚本
└── LICENSE                       # MIT 开源协议
```

---

## 快速开始

### 环境要求

- **前端开发与构建**：Node.js 22+、npm
- **采编与封面脚本（可选）**：Python 3.9+（依赖 `feedparser`、`Pillow` 等）

### 安装与本地预览

```bash
cd ai-news-app
npm ci
npm run dev
```

启动后在浏览器访问 Vite 输出的本地地址即可预览全部历期期刊。

### 校验、构建与测试

```bash
cd ai-news-app

# 校验所有期刊结构、文章 ID、链接与本地图片，并检查跨期重复
npm run check:edition

# TypeScript 类型检查与 ESLint 规范检查
npm run lint

# 生产构建（自动汇总 editions/*.json 生成站点数据）
npm run build

# 运行阅读计时、时长估算与多设备合并单元测试
node --test scripts/reading.test.mjs
```

如需运行 `pipeline/` 的 Python 回归测试（需安装 `feedparser` 和 `python-dateutil`）：

```bash
python3 -m unittest discover -s pipeline
```

---

## 自动化采编脚本一览

| 脚本 | 作用 |
| --- | --- |
| `ai-news-app/scripts/fetch-candidates.py` | 分层抓取 OpenAI、Anthropic、DeepMind、HuggingFace、HN 等官方与媒体候选池 |
| `ai-news-app/scripts/assemble-edition.mjs` | 汇总/合并分批稿件并生成标准期刊 JSON |
| `ai-news-app/scripts/generate-covers.py` | 按栏目色系与文章 ID 参数化生成 `1200×675` WebP 封面图 |
| `ai-news-app/scripts/check-edition.mjs` | 校验期刊字段、图片路径与站外链接规范 |
| `ai-news-app/scripts/check-duplicate-editions.mjs` | 校验跨期重复文章 |
| `ai-news-app/scripts/check-reading-budget.mjs` | 校验早/晚报阅读时长预算 |
| `ai-news-app/scripts/reading-sync.mjs` | 可选的独立多设备阅读进度同步服务（需通过环境变量配置密钥） |

更详细的采编流程、定时调度与多设备同步配置，请查阅 [ai-news-app/README.md](ai-news-app/README.md) 和 [NEXT-AI-2.0.md](NEXT-AI-2.0.md)。

---

## 安全与配置说明

- 所有运行密钥与敏感配置（如 `SYNC_KEYS`、`FEISHU_PROFILE`、`FEISHU_USER_OPEN_ID`、`MIAODA_APP_ID` 等）建议通过环境变量注入，切勿将 `.env`、私钥或访问令牌提交至代码仓库。
- 多设备阅读同步服务 `reading-sync.mjs` 应部署在 HTTPS 反向代理之后，并将数据目录放在仓库之外。

---

## 开源协议

本项目基于 [MIT License](LICENSE) 开源。
