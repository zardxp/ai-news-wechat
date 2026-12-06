# Next AI 2026-12-06 期事实核验记录

本期日期为 2026 年 12 月 6 日，按北京时间编排，采用全新 **B 档精刊 + 原生前端信息图** 省流采编工作流产出，共收录 10 篇原创深度与精炼解读文章（模型前线、工具实战、研究与开源、算力与商业、政策与治理每栏 2 篇；含 2 篇置顶重点深度报道与 8 篇精炼分析）。站内 JSON 仅显示简短来源名称，以下保留原始出处与核验网址供编辑复查。

## 01 `20261206-qwen4-35b-a3b` — 阿里开源 Qwen4-35B-A3B（置顶 · 模型前线）

- 阿里云官方发布（alibabacloud.com）· 12 月 4 日：以 Apache 2.0 协议开源多模态 MoE 模型 Qwen4-35B-A3B，定位为企业闭源旗舰 Qwen4-Max 的社区开源对应版本；核心网络 35B 总参、单步仅激活约 3B 参数；第 2 层嵌入 20B 参数 n-gram 查找表与 2B 多词元预测（MTP）头，总结构参数约 56.8B；3:1 交错排布 Gated DeltaNet 线性注意力与 Qwen 稀疏注意力，原生支持 104.8 万（1M）词元多模态上下文。
- TechNode（technode.com）· 12 月 5 日：开源发布动向与量化版本在 24GB–32GB Apple Silicon Mac 及单卡 GPU 本地部署表现报道。
- VentureBeat（venturebeat.com）· 12 月 5 日：稀疏 MoE 外挂查找表架构解析及阿里云百炼、OpenRouter 等托管上线情况。
- vLLM 官方（vllm.ai）· 12 月 4 日：首发同步支持的推理与本地运行时清单（vLLM、SGLang、Ollama、Unsloth、LM Studio、MLX、llama.cpp）。

## 02 `20261206-tsmc-nvidia-supply-shift` — 台积电亚利桑那扩产与英伟达内控警报（置顶 · 算力与商业）

- TechCrunch · 12 月 4–5 日：报道台积电亚利桑那厂追加 1,000 亿美元投资，以及英伟达 SEC 文件披露推迟 Form 10-Q 季报和高管闭门国会作证情况（`https://techcrunch.com/2026/12/04/tsmc-adds-100b-to-arizona-factory-because-everyone-is-thirsty-for-chips/`、`https://techcrunch.com/2026/12/04/in-new-sec-filing-nvidia-faults-its-own-bosses-as-huang-probe-continues/`、`https://techcrunch.com/2026/12/05/jensen-huang-does-not-recall/`）。
- SEC 公告 / CBS News · 12 月 5 日：英伟达 Form 10-Q 延期声明指出财务报告内部控制存在「重大缺陷」，高级管理层未能在最高层树立恰当合规基调（"tone at the top"），未能妥善披露与自查利益冲突。
- IT之家（`https://www.ithome.com/1/037/605.htm`）· 12 月 6 日：台积电亚利桑那五期动工与 CEO 魏哲家追加投资报道，并澄清美国总规划投资规模现升至 2,650 亿美元。
- AI Weekly（花旗 / 巴克莱研究报告）· 12 月：经历 2026 年峰值后，预计 2027 年科技巨头用于 AI 基础设施建设的发债规模将放缓 10%–12%。

## 03 `20261206-chatgpt-unified-limits` — ChatGPT 统一额度池、计费修正致歉与语音切换（工具实战）

- OpenAI 官方说明（openai.com）· 12 月初：Chat 与 Work/Codex 合并为统一界面与共享额度池（Plus / Pro / Business 适用，基础 Instant 即时聊天不计入）；宣布传统「标准语音」与「高级语音」将于 2026 年 12 月 11 日退役，全部切换至全双工 GPT-Live（Plus 含约 3 小时语音额度）；ChatGPT Pro 推出 Composer 下一句预测（`Tab` 键采纳）正式版；针对计费漏洞修复后的限额变化向用户致歉并为 Go/Plus/Pro/Business 提供一次性额度重置。
- UNILAD Tech（uniladtech.com）· 12 月初：报道修复 GPT-6.2 上线计费配置漏洞后触发限额速度显著加快（GPT-6.2 Astra 快约 40%，Sol 快约 25%）。
- Clarín（clarin.com）· 12 月初：报道 Plus 端估测每 5 小时约 5–45 条 Astra 或 15–180 条 Sol（随推理深度波动）外加滚动周限额的配额细节。

## 04 `20261206-anthropic-loss-curve` — Anthropic 公开历代 Claude 预训练损失曲线（模型前线）

- 量子位（`https://www.qbitai.com/2026/12/515539.html`）· 12 月 5 日：报道 Anthropic 首席科学官 Jared Kaplan 于 12 月 4 日公开从 Claude 1 至未发布新一代的预训练 loss 曲线，以及联合创始人 Sam McCandlish 在 X 披露 2026 年多数公开发布 Claude 模型训练算力明显低于加州 AI 安全框架设定的 $10^{26}$ FLOPs 前沿模型计算门槛。
- Latent Space（latent.space）与 MLQ.ai（mlq.ai）· 12 月 4 日：解读 Claude Sonnet 3.5、3.6、3.7 预训练 loss 几乎相近却因强化学习（RL）与后训练带来大幅能力跃升，指出单看预训练 loss 易被工程技巧规避、难以衡量真实能力与安全风险。

## 05 `20261206-claude-code-js-mode` — Claude Code JS 编排模式与 Vercel 人机协同看板（工具实战）

- InfoQ（`https://www.infoq.cn/article/HUdVL13figaTiIIyb0Nh`）· 12 月 5 日：报道 Anthropic 在 Claude Code v2.1.323 中新增可选实验特性「Code Mode（JavaScript 模式）」，支持模型直接编写 JavaScript 代码在单步内并发编排命令、批量读改文件并过滤冗长输出后再回传上下文。
- InfoQ（`https://www.infoq.cn/article/XmvfSmNkTp214EKmZA4g`）· 12 月 6 日：报道 Vercel 推出实验性人机协同看板 Vercel Board，实现人类与代码智能体协同任务调度。
- Flavio Copes（flaviocopes.com）、ExplainX（explainx.ai）与 Vercel 官方（vercel.com）· 12 月：Code Mode 工作机制对比以及 AI SDK 7.1、无头 UI SDK 与 GitHub/Linear/Slack 双向状态协同说明。

## 06 `20261206-minicpm5-edge-moe` — MiniCPM5-15B-A2.5B 端侧稀疏 MoE 模型（研究与开源）

- 量子位（`https://www.qbitai.com/2026/12/515458.html`）· 12 月 5 日：报道面壁智能与清华大学联合支持的 OpenBMB 团队于 12 月初开源端侧智能体模型 MiniCPM5-15B-A2.5B，总参 15B、单步推理仅激活 2.5B 参数，结合专家预取路由与调度优化可在手机端本地运行，并在高难度竞赛数学推理评测中表现突出。
- 魔搭社区（modelscope.ai）与 Pandaily（pandaily.com）· 12 月初：开源权重发布信息、端侧稀疏激活架构及移动端部署内存带宽约束报道。

## 07 `20261206-openai-math-simons` — OpenAI 公开数学手稿库并捐资核验，BAIR 推出 FantasticML（研究与开源）

- OpenAI 官方博客 / GitHub `openai/math`（`https://github.com/openai/math`）· 12 月初：开源仓库累积突破 730 篇未公开前沿模型产出的机器撰写数学手稿（Apache 2.0 协议，含部分 Lean 形式化尝试）；宣布向 Simons 基金会捐赠 500 万美元资助独立研讨会与核验算力。
- BAIR（伯克利 AI 研究院 `berkeley.edu`）· 12 月 5 日：发布 FantasticML 基准，汇集 48 项由一线研究者验证的活跃机器学习前沿开放任务，纠偏单篇论文复现类评测水分。
- 量子位（`https://www.qbitai.com/2026/12/515507.html`、`https://www.qbitai.com/2026/12/515109.html`）· 12 月 5 日：围绕四维光滑庞加莱猜想等探索及克雷数学研究所对 AI 参与解题奖金归属讨论报道（稿件已标注相关手稿尚未经过同行完整复核）。

## 08 `20261206-openai-50b-and-youtube-ai` — OpenAI 500 亿美元 ARR 与政务折扣，YouTube 切断纯 AI 音轨分成（算力与商业）

- TechCrunch（`https://techcrunch.com/2026/12/04/openais-annualized-revenue-reportedly-hovers-at-50b/`）· 12 月 5 日：报道 OpenAI 年化营收（ARR）徘徊在 500 亿美元左右、季度增长一度趋平。
- OpenAI 官方公告（`https://openai.com/index/expanding-ai-access-california-government`）· 12 月 4 日：向加州州及地方政府机构开放 ChatGPT Enterprise，免除每用户月度平台基础费并给予用量 50% 折扣。
- Music Business Worldwide / TechCrunch（`https://techcrunch.com/2026/12/05/youtube-says-its-cutting-off-fully-ai-tracks-from-subscription-payouts/`）· 12 月 5 日：YouTube 宣布将完全由 AI 生成的音轨移出 YouTube Music / Premium 会员订阅收入分成池（非全站下架），并上线声音克隆检测工具。

## 09 `20261206-mi6-fbi-agentic-cyber` — MI6 局长多哈论坛警示，FBI 与 DoorDash 披露自主渗透攻击（政策与治理）

- 英国政府官网（`gov.uk`）/ CBS News · 12 月 5 日：英国军情六处（MI6）局长 Blaise Metreweli 在卡塔尔第 24 届多哈论坛警示 AI 潜在灾难性风险与网络破坏期，点名冲突加速、个性化 deepfake 认知操纵、关键基建与加密脆弱性及化生武器隐患，提出借助 G20 轮值主席国推动「AI for Good」并强调人类控制权。
- The Hacker News · 12 月 5 日：美国 FBI 与 CISA 警示黑客正利用开源自主 AI 渗透测试框架 ARTEX 自动化攻击政府与关键基础设施。
- The Verge（`https://www.theverge.com/tech/1050304/doordash-november-cyberattack-ai-tools-data-breach`）· 12 月 4 日：DoorDash 披露 11 月遭遇「自动化 AI 工具」网络攻击，导致部分用户地址与联系方式泄露。

## 10 `20261206-china-tengchong-aie-education` — 腾冲论坛、珠海 AIE 展与跨境校园 AI 边界讨论（政策与治理）

- 新华社 / 中国网 · 12 月 5–6 日：2026 腾冲科学家论坛人工智能论坛 12 月 5 日在云南举行，以「迈向自主智能体：塑造人工智能的未来」为主题，发布「领导参考—AI 智参引擎」及 AI4S 示范与算力合作计划；另报道澳门「濠江弦歌·以文育人」基础教育研讨会专家强调 AI 助力因材施教，不替代人际情感与试错过程。
- 东方财富 / 人民网 · 12 月 6 日：2026 全球智能制造与电子产品博览会（AIE 电子展）12 月 5–6 日在珠海闭幕，广深珠密集首发 AI 智能眼镜、具身伙伴等端侧产品。
- Law Commentary · 12 月初：美国部分家长联盟向 Google 发起联邦集体诉讼，要求从校用电脑及教育套件中移除 Gemini AI 功能。

## 配图与图解说明

- **封面图（10 张 `1200×675` WebP，零文字、零水印）**：
  - 2 篇置顶重点报道（`20261206-qwen4-35b-a3b`、`20261206-tsmc-nvidia-supply-shift`）由图像生成模型产出专属头条主视觉；
  - 其余 8 篇常规报道由仓库内置参数化封面引擎 `ai-news-app/scripts/generate-covers.py` 按栏目色系与文章 ID 哈希本地零 Token 定制生成，10 篇封面全站互不重复。
- **文内信息图（22 组前端原生图解）**：
  - 本期起启用前端原生结构化信息图组件 `EditorialInfographic`（涵盖 `kpi` 核心指标、`flow` 机制链路、`compare` 横向对比、`bars` 刻度对照、`quadrant` 四象限与 `checklist` 实操清单 6 种版式），2 篇置顶深读各配 3 组图解、8 篇精炼解读各配 2 组图解，由浏览器直接高清自适应渲染，不再批量生成静态文内图。
