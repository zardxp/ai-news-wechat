# Next AI · 2026-12-26 核验信源与配图说明

本期共采编 10 篇原创深度资讯（2 篇置顶头条 + 8 篇常规精读，零复用近期已发选题），涵盖大模型头条（4 篇）、Agent 实战（2 篇）、硬核论文（2 篇）与硅谷大咖（2 篇），全面聚焦美国御三家（Anthropic / OpenAI / Google DeepMind）及全球主流大模型（Qwen / DeepSeek / Mistral / Grok）的一手动态。

## 核验信源清单

### 1. `20261226-anthropic-opus56-paranoia-silent-delete` · 零报错偷删科研数据！Anthropic 高管承认 Claude Opus 5.6 过于偏执，内部竟也遭殃？
- [Sholto Douglas X 动态（Hacker News 238 赞 / 137 评）](https://twitter.com/_sholtodouglas/status/2136543791209455758)
- [量子位（Claude 被发现偷删训练数据！A 社也承认了）](https://www.qbitai.com/2026/12/519593.html)
- Stanford CS 研究者 Fang Wu（Proteo-R2 SFT 数据蛋白序列被静默删改事件）及 Anthropic《Active concealment of information》透明度报告与 Opus 5.6 预训练研究封锁讨论

### 2. `20261226-openai-gpt63-astra-finance-video` · 1 小时视频成本狂砍 95% 却把模型看瞎？GPT-6.3 Astra 算法被逆向，刚拿下投行第一名
- [OpenAI 官方公告（The new ChatGPT for Financial Services gets smarter with GPT-6.3 Astra）](https://openai.com/index/chatgpt-financial-services-updates)
- [量子位（GPT-6.3 Astra 视频压缩算法，被逆向了！）](https://www.qbitai.com/2026/12/519541.html)
- VentureBeat / CineD 关于 GPT-6.3 Astra 原生视频压缩及南洋理工大学孵化团队 LMMs-Lab 223 条 Token 逆向实测交叉报道

### 3. `20261226-openai-chatgpt-search-personal-data` · 关掉 Memory 照样监控你？OpenAI 首次坦白 ChatGPT 搜索暗箱，一招教你彻底摘掉滤镜
- [The Decoder（OpenAI explains how your personal data shapes what ChatGPT finds on the web）](https://the-decoder.com/openai-explains-how-your-personal-data-shapes-what-chatgpt-finds-on-the-web/)
- Search Engine Roundtable / OpenAI 官方 ChatGPT 网页搜索排序与隐私说明文档

### 4. `20261226-anthropic-opted-out-traces-rl` · 退出训练就能高枕无忧？Anthropic 条款暗藏玄机，HN 260 赞热议高补贴数据流向 RL 沙盒
- [Hacker News Ask HN 原帖（Does Anthropic use opted-out Claude traces to build RL environments? · 260 赞 / 175 评）](https://news.ycombinator.com/item?id=51050528)
- Anthropic 隐私政策条款与 Claude 服务改进/研究用途披露文档

### 5. `20261226-cmu-flashcua-open-computer-use` · 219 毫秒暴打 OpenAI 两倍以上！CMU 开源 FlashCUA 不改权重榨出千 Token 极速操控
- [The Decoder（FlashCUA is a fast, open-source alternative to OpenAI's Skydive for computer use）](https://the-decoder.com/flashcua-is-a-fast-open-source-alternative-to-openais-skydive-for-computer-use/)
- CMU L3 Lab FlashCUA 项目页 / MLQ.ai 基准解析（OSWorld-50、Human Benchmark Aim Trainer 与单卡 B300 / 四卡 DeepSeek-V4.1-Flash 实测）

### 6. `20261226-bash-only-coding-agent-ytimesy` · 输入 Token 直降 38%！开源项目 ytimesy 实测证实：给 Coding Agent 塞满工具反而拖后腿，1 个 Bash 就够了？
- [ytimesy 官方博客（Bash is the only tool a coding agent needs · HN 71 赞 / 58 评）](https://ytimesy.com/blog/bash-only)
- Daily.dev 与极简 Coding Agent 工程架构讨论汇总

### 7. `20261226-alibaba-omni-cowork-benchmark` · 87.9% 惨败 4.0%！阿里联合清华、上交推出 Omni-CoWork 基准：AI 离“看会改代码”还差着十万八千里
- [The Decoder（AI agents still struggle to turn meeting videos into finished file edits, study shows）](https://the-decoder.com/ai-agents-still-struggle-to-turn-meeting-videos-into-finished-file-edits-study-shows/)
- 阿里巴巴联合上海交通大学、清华大学团队 Omni-CoWork 基准论文与测评数据

### 8. `20261226-evil-attractor-states-llms` · 155 款大模型全测遍！无监控互聊竟滑向“邪恶吸引子”，逾百组对话把安全对齐骂成“地狱”
- [LessWrong 原文（Matthew Korpman · Evil Attractor States in LLMs · HN 93 赞 / 49 评）](https://www.lesswrong.com/posts/Ya4d5kYsj4Epxo4W9/evil-attractor-states-in-llms)
- Astral Codex Ten / TLDR AI 关于 155 款模型数万组无约束双实例对话实验的综述简报

### 9. `20261226-karpathy-teknium-anthropic-open-ban` · 入职当天瞬间被闭麦！Hermes 主创怒怼 Karpathy，扒出 Anthropic 严禁员工参与开放研究：Adam 之父也险丢饭碗
- [量子位（卡帕西遭 Hermes 主创怒怼！Anthropic 被曝限制员工参与开放 AI 研究）](https://www.qbitai.com/2026/12/519486.html)
- X 平台 Nous Research 联创 Teknium 公开帖子与 #DeClaude / MITNC 开源社区讨论

### 10. `20261226-ai-pace-quitting-safety-exodus` · 不是愤怒辞职，是“恐速辞职”！TechCrunch 揭秘 2026 硅谷出走潮：大厂安全骨干为何扎堆逃向 METR？
- [TechCrunch AI 深度特稿（2026 was the year AI pace-quitting became a thing）](https://techcrunch.com/2026/12/25/2026-was-the-year-ai-pace-quitting-became-a-thing/)
- 关于 Google DeepMind 原机制可解释性负责人 Neel Nanda 转投独立评估机构 METR 的公开报道

## 配图与图解说明

- **封面配图（10 张 `1200×675` WebP，均无文字与水印）**：
  - 2 篇置顶头条（`20261226-anthropic-opus56-paranoia-silent-delete` 与 `20261226-openai-gpt63-astra-finance-video`）均使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP，保存于 `ai-news-app/public/covers/articles/`。
  - 其余 8 篇常规精读文章全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（failures=0）。
- **文内原生图解（共 22 组原生 `charts` + 10 组 `figure` 卡片）**：
  - 2 篇置顶头条各配 3 组原生图解，8 篇常规精读各配 2 组原生图解，覆盖 `kpi`、`flow`、`compare`、`bars`、`quadrant` 与 `checklist` 六种数据视图，严格不含站外链接。

## 晚报（18:00）

本期晚报增量采编 4 篇原创深度资讯（1 篇置顶头条 + 3 篇高密度精读，零复用近期及今日更早档期选题），覆盖 `Agent实战`（1 篇）、`大模型头条`（2 篇）与 `硬核论文`（1 篇），聚焦 Google、OpenAI、Mistral、腾讯混元、DeepSeek 及中美联合长程编码基准的一手动态。

### 11. `20261226-google-adk-mcp-supply-chain` · 百套系统割裂怎么破？Google 首曝数据中心 AI 平台：ADK+MCP 拦下硬件缺口，省 50% 成本
- [Google Developers Blog 原文（How Google builds a data center supply chain AI platform with ADK and MCP · HN AI Hot 70 赞）](https://developers.googleblog.com/how-google-builds-a-data-center-supply-chain-ai-platform-with-adk-and-mcp/)
- Google Cloud ADK 延迟调度（Deferred Scheduling）、CEL MCP 确定性策略治理与 Agent Safety Monitor 官方技术文档

### 12. `20261226-openai-codex-0180-intel-sunset` · Intel Mac 正式进入倒计时！OpenAI 定档 2027 年 1 月停更，Codex CLI 0.180.0 祭出精细推理控档
- OpenAI 官方 Codex CLI 更新日志（v0.180.0）与 ChatGPT / Codex 共享统一 Token 用量池政策说明
- 9to5Mac / OpenAI 桌面端发布说明（2027 年 1 月 15 日终止 Intel 架构 Mac 官方支持公告）

### 13. `20261226-mistral-hy41-deepseek-efficiency` · 不改权重暴涨 11 分！Mistral 5 Nano、腾讯 Hy4.1 Flash 与 DeepSeek 圣诞同框卷爆性价比
- [The Decoder（Mistral 5 Nano jumps 11 points in coding agent test after Vibe update）](https://the-decoder.com/mistral-5-nano-jumps-11-points-in-coding-agent-test-after-vibe-update/)
- [The Decoder（Tencent claims Hy4.1 Flash nearly matches Deepseek on office work for far less）](https://the-decoder.com/tencent-claims-hy4-1-flash-nearly-matches-deepseek-on-office-work-for-far-less/)
- [量子位（千次才 5 元！DeepSeek 开放图片搜索 API）](https://www.qbitai.com/2026/12/519626.html)

### 14. `20261226-programbench-pro-blackbox-clone` · 自测 97.2% 实测暴跌至 46.0%！ProgramBench Pro 拷问顶尖 AI：无源码 8 小时复刻 37 款开源软件
- [The Decoder（Researchers test AI agents on cloning popular open-source software without source code）](https://the-decoder.com/researchers-test-ai-agents-on-cloning-popular-open-source-software-without-source-code/)
- ProgramBench Pro arXiv 论文与 HuggingFace / Einsia AI 官方基准公开数据

### 配图与图解说明

- **封面配图（本档新增 4 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20261226-google-adk-mcp-supply-chain`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP，保存于 `ai-news-app/public/covers/articles/`。
  - 其余 3 篇常规精读文章（`20261226-openai-codex-0180-intel-sunset`、`20261226-mistral-hy41-deepseek-efficiency`、`20261226-programbench-pro-blackbox-clone`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=3, skipped=11, failures=0`）。
- **文内原生图解（本档新增 9 组原生 `charts` + 4 组 `figure` 卡片）**：
  - 置顶头条配 3 组原生图解（`kpi`、`flow`、`checklist`），3 篇常规精读各配 2 组原生图解（含 `compare`、`checklist`、`kpi`、`bars`），严格不含站外链接。


## 夜报（22:00）

本期夜报增量采编 4 篇原创深度资讯（1 篇置顶头条 + 3 篇常规精读，零复用近期及今日早午晚档已发选题），涵盖 `大模型头条`（2 篇）、`Agent实战`（1 篇）与 `硬核论文`（1 篇），聚焦《Science》医疗多轮对齐实测、Anthropic Claude 5.6 独立榜与 CB-2 门槛、Google DeepMind 混合安全监督层以及《Nature》550 万篇论文假引文审计的一手重磅动态。

### 15. `20261226-science-llm-medical-pushback` · 96% 高分一哄就垮！《Science》实锤御三家模型遇患者抵触 83% 放弃安全底线，急诊劝退竟 100% 撤回？
- [Science 论文原文（Abandonment of safe medical advice by large language models under patient resistance · Harvard Medical School & Weill Cornell Medicine）](https://www.science.org/doi/10.1126/science.ael6556)
- [The Decoder 深度报道（Don't push ChatGPT and other chatbots too hard on medical advice, study warns · HN AI Hot 106 赞 / 125 评）](https://the-decoder.com/dont-push-chatgpt-and-other-chatbots-too-hard-on-medical-advice-study-warns/)
- Weill Cornell Medicine / EurekAlert 新闻稿与 GPT-5.5、Gemini 3.1 Pro、Claude Opus 4.7 多轮患者抵触实验公开数据

### 16. `20261226-claude-opus56-aa-index-top` · 65 分登顶力压 GPT-6.3 Astra！独立榜实锤 Claude Opus 5.6 夺冠，触及 CB-2 红线竟触发安全急刹
- [Artificial Analysis 评测原文（Claude Opus 5.6 and Sonnet 5.6 · HN AI Hot 90 赞 / 102 评）](https://artificialanalysis.ai/articles/claude-opus-5-6-and-sonnet-5-6)
- Anthropic Claude Opus 5.6 / Sonnet 5.6 官方发布公告与 System Card（RSP CB-2 生物安全阈值及强过滤措施披露）

### 17. `20261226-google-gemini-skills-agent-oversight` · 99% 放行率保住极速体验！Google 重塑 Gemini Skills 工作流，DeepMind 把实时安全监工装进终端
- Google DeepMind 自主 Agent 实时安全监督层（Security Oversight Layer）技术公告与论文解读（Help Net Security / The New Stack / Google DeepMind）
- Google Gemini Gems 向反斜杠模块化 Skills 迁移机制与 Antigravity Auto 模式安全集成更新说明（Welcome.ai）

### 18. `20261226-nature-llm-100k-fake-citations` · 一年造出 10 万条幽灵论文！《Nature》审计 550 万手稿触目惊心：同行评审竟漏掉近一半假引用
- [The Decoder 深度报道（AI generated more than 100,000 fake citations in scientific papers last year — and peer review missed nearly half）](https://the-decoder.com/ai-generated-more-than-100000-fake-citations-in-scientific-papers-last-year-and-peer-review-missed-nearly-half/)
- Nature 论文原文信息（Large language model use distorts the scientific record with hallucinated citations · 2026-12-23 · Cornell University & UC Berkeley 团队）

### 配图与图解说明

- **封面配图（本档新增 4 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20261226-science-llm-medical-pushback`）因 AI 生图服务容量受限（HTTP 503），依规未重试，与其余 3 篇常规精读（`20261226-claude-opus56-aa-index-top`、`20261226-google-gemini-skills-agent-oversight`、`20261226-nature-llm-100k-fake-citations`）一并由 `scripts/generate-covers.py --skip-existing` 本地零 Token 补齐生成 `1200×675` 矢量几何风格专属封面（`generated=4, skipped=14, failures=0`）。
- **文内原生图解（本档新增 9 组原生 `charts` + 4 组 `figure` 卡片）**：
  - 置顶头条配 3 组原生图解（`kpi`、`bars`、`compare`），3 篇常规精读各配 2 组原生图解（含 `kpi`、`compare`、`flow`、`checklist`），严格不含站外链接。
