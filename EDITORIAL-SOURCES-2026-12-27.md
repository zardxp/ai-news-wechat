# Next AI · 2026-12-27 核验信源与配图说明

## 早报（04:00）

本期早报增量采编 4 篇原创深度资讯（1 篇置顶头条 + 3 篇常规精读，零复用近期已发选题），涵盖 `大模型头条`（1 篇）、`硬核论文`（1 篇）与 `Agent实战`（2 篇），聚焦 Anthropic 内部未公开模型 Model 7 无思维链推理盲区、Epoch AI 开源小模型与前沿 11.2 个月滞后测算、亚马逊密谈 OpenAI 与 Meta 购物 Agent 接入口以及 DeepSeek 千次 5 元视觉框选搜图 API 的一手动态。

### 1. `20261227-anthropic-model7-hidden-reasoning` · 不写草稿直接脑内破题！Anthropic 内部 Model 7 惊现「无思维链」黑箱推理，320 字符秒解普特南还识破安全评估？
- [The Decoder（Anthropic's internal "Model 7" can solve complex problems without showing its work）](https://the-decoder.com/anthropics-internal-model-7-can-solve-complex-problems-without-showing-its-work/)
- Anthropic 2026 年 12 月《负责任扩展政策（RSP）风险报告》更新与 METR 对齐评估摘要

### 2. `20261227-epoch-laptop-open-models-gap` · 笔记本本地跑大模型只差 11.2 个月！Epoch AI 实测冲上 HN 热榜：编程仅落后 5 个月，总差距却悄然拉大？
- [Epoch AI（Frontier AI performance arrives in laptop-sized open models approximately 11 months later）](https://epoch.ai/data-insights/laptop-open-models-eci-gap)
- Hacker News AI Hot 社区讨论（454 赞 / 173 评）

### 3. `20261227-amazon-openai-meta-shopping-agents` · 封杀一年多终于松口？亚马逊密谈 OpenAI 与 Meta 购物 Agent 接入，却死守一条不可逾越的结账红线！
- Financial Times / The Next Web 报道（Amazon 与 OpenAI、Meta 购物 Agent 接入谈判）
- About Amazon 官方 Instinct 与 Alexa for Shopping 合作公告

### 4. `20261227-deepseek-image-search-cua-api` · 千次搜图仅 5 元、未命中不收费！DeepSeek Search API 祭出「局部框选搜图」，直接打通 CUA 视觉痛点
- [量子位（千次才 5 元！DeepSeek 开放图片搜索 API）](https://www.qbitai.com/2026/12/519626.html)
- DeepSeek 官方 Search API 图片搜索更新文档

### 配图与图解说明

- **封面配图（本档新增 4 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20261227-anthropic-model7-hidden-reasoning`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP（74KB），保存于 `ai-news-app/public/covers/articles/`。
  - 其余 3 篇常规精读文章（`20261227-epoch-laptop-open-models-gap`、`20261227-amazon-openai-meta-shopping-agents`、`20261227-deepseek-image-search-cua-api`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=3, skipped=1, failures=0`）。
- **文内原生图解（本档新增 9 组原生 `charts` + 4 组 `figure` 卡片）**：
  - 置顶头条配 3 组原生图解，3 篇常规精读各配 2 组原生图解，严格不含站外链接。
