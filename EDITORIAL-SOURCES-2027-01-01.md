# Next AI · 2027-01-01 核验信源与配图说明

## 早报（04:00）

本期早报增量采编 6 篇原创深度资讯（1 篇置顶头条 + 5 篇常规精读，零复用近期已发选题）与 8 条精选 AI 简讯，深度覆盖 `大模型头条`（2 篇）、`硅谷大咖`（1 篇）、`硬核论文`（1 篇）、`Agent实战`（1 篇）与 `算力风向`（1 篇）全部五大板块，简讯同步补齐客户端平台支持、推理模型落地、桌面控屏、算力硬件路线图及行业反思动态。

### 深度文章核验信源（6 篇）

1. `20270101-chatgpt-desktop-codex-diff-leak` · ChatGPT 桌面端绕过开关传代码，OpenAI 已急修（置顶头条 · 大模型头条）
   - [Mooth（ChatGPT Desktop uploads local code with training and analytics off）](https://mooth.ai/blog/chatgpt-desktop-privacy-switch-bypass)
   - [GitHub Issue（openai/codex#71902）](https://github.com/openai/codex/issues/71902)

2. `20270101-openai-quarterly-loss-burn-vs-anthropic` · OpenAI 单季营业亏损 135 亿美元，考验上市叙事（硅谷大咖）
   - [24/7 Wall St.（OpenAI Lost More Money in 3 Months Than Anthropic Has in Its Entire History）](https://247wallst.com/investing/2026/12/30/openai-lost-more-money-in-3-months-than-anthropic-has-in-its-entire-history-and-it-still-wants-to-go-public/)

3. `20270101-google-genai-prohibited-policy-jan5` · Google 新版生成式 AI 政策 1 月 5 日生效（大模型头条）
   - [Google（Generative AI Prohibited Use Policy）](https://policies.google.com/terms/generative-ai/use-policy)

4. `20270101-claude-conjecture-163-biology-audit` · AI 生物猜想撞常识墙：拆解 Claude 163 号提案（硬核论文）
   - [The Decoder（Claude made a biology problem more complicated than it needed to be, critics say）](https://the-decoder.com/claude-made-a-biology-problem-more-complicated-than-it-needed-to-be-critics-say/)

5. `20270101-mistral-5-nemochonks-open-weights` · 单卡跑百万上下文：Mistral 5 开源版与商用门槛（Agent实战）
   - [Mistral AI 官方新闻（Mistral News）](https://mistral.ai/news/)

6. `20270101-deepseek-systemic-risk-l3-weights` · 立起 L3 停发红线：DeepSeek 发布风险管理政策（算力风向）
   - [DeepSeek 官网（DeepSeek）](https://deepseek.com)

### 精选 AI 简讯核验信源（8 条）

1. `20270101-b-openai-intel-mac-codex-eol` · OpenAI 1月15日停更 Intel Mac 客户端
   - [OpenAI 帮助中心（End of Intel Mac Support for ChatGPT and Codex）](https://help.openai.com/en/articles/10322238-end-of-intel-mac-support-for-chatgpt-and-codex)
2. `20270101-b-google-gemini-helium-ai-mode` · Google 推进 Gemini Helium：主打高并发子代理
   - [Google AI Blog（The latest AI news we announced in December 2026）](https://blog.google/innovation-and-ai/technology/ai/google-ai-updates-december-2026/)
3. `20270101-b-xai-grok-build-windows-use` · xAI 为 Grok Build 上线原生 Windows 控屏
   - [Grok 官网（xAI Grok）](https://grok.com)
4. `20270101-b-nvidia-nemotron4-super-roadmap` · NVIDIA 公布 Nemotron 4 路线图：2027年初交付
   - [NVIDIA 官网（NVIDIA Nemotron）](https://www.nvidia.com/en-us/ai-data-science/nemotron/)
5. `20270101-b-techcrunch-ai-graveyard-2026` · TechCrunch 发布 2026「AI 阵亡名单」盘点退场潮
   - [TechCrunch（The AI graveyard: a running list of projects and startups that didn’t make it）](https://techcrunch.com/2026/12/31/the-ai-graveyard-a-running-list-of-projects-and-startups-that-didnt-make-it/)
6. `20270101-b-ai-strange-math-tensor-geometry` · AI 自创「奇异数学」：张量几何推演获菲尔兹奖得主认可
   - [TechCrunch（AI is coming up with math that even experts find strange）](https://techcrunch.com/2026/12/31/ai-is-coming-up-with-math-that-even-experts-find-strange/)
7. `20270101-b-anthropic-house-democrats-donations` · 开源追踪：美众院全数新晋民主党议员均获 Anthropic 捐款
   - [GitHub 开源追踪（kevinnbass/anthropic-political-money-and-network）](https://github.com/kevinnbass/anthropic-political-money-and-network/tree/main/figures/every_new_house_democrat_and_anthropic)
8. `20270101-b-sri-lanka-ai-hate-academy` · 卧底揭露斯里兰卡「AI 学院」批量生成反移民仇恨帖骗取分成
   - [Tamil Guardian（Sri Lankan 'academy' continues training hundreds to spread racist AI content in Britain）](https://www.tamilguardian.com/content/sri-lankan-academy-continues-training-hundreds-spread-racist-ai-content-britain-despite)

### 配图与图解说明

- **封面配图（本档新增 6 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20270101-chatgpt-desktop-codex-diff-leak`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP（66KB），保存于 `ai-news-app/public/covers/articles/`。
  - 其余 5 篇常规精读文章（`20270101-openai-quarterly-loss-burn-vs-anthropic`、`20270101-google-genai-prohibited-policy-jan5`、`20270101-claude-conjecture-163-biology-audit`、`20270101-mistral-5-nemochonks-open-weights`、`20270101-deepseek-systemic-risk-l3-weights`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=5, skipped=1, failures=0`）。
- **文内原生图解（本档新增 13 组原生 `charts` + 6 组 `figure` 卡片）**：
  - 置顶头条配置 3 组（`kpi`、`flow`、`compare`），其余 5 篇深度各配置 2 组（涵盖 `bars`、`compare`、`checklist`、`kpi`、`quadrant`、`flow` 六类原生图解组件），全部由前端零外链渲染。


## 午报（11:00）

本期午报增量采编 6 篇原创深度资讯（1 篇置顶头条 + 5 篇常规精读，零复用近期及今日早报已发选题）与 8 条精选 AI 简讯，深度覆盖 `大模型头条`（2 篇）、`Agent实战`（1 篇）、`硬核论文`（1 篇）与 `硅谷大咖`（2 篇）四大板块，简讯同步补齐 Wasm 内核沙盒、具身智能实测对标、OpenAI 模型配额与全双工视频、决策信息论论文、数学家反思、行业评论与第三方安全测评动态。

### 深度文章核验信源（6 篇）

1. `20270101-google-ftc-coppa-1b-schools-consent` · 把家长同意当「减速带」？Google领10亿美元史上最大COPPA罚单，被迫上线「无AI版」搜索（置顶头条 · 大模型头条）
   - [The Guardian（Google treated consent as a 'speed bump' in the AI race – a $1B miscalculation）](https://www.theguardian.com/technology/2026/dec/31/google-ai-schools-consent)

2. `20270101-river-1-base-babuschkin-gb300-moe` · 4人60天烧出2.66万亿MoE！前xAI联创开源River-1-Base，57.3% MFU对撞22万卡Grok 5（大模型头条）
   - [Simon Willison（Grok 5 and River-1-Base）](https://simonwillison.net/2026/Dec/31/grok-5-and-river-1-base/)
   - [SpaceXSI（Grok 5）](https://spacexsi.com/news/grok-5)

3. `20270101-microsoft-mai-cyber2-flash-mdash` · 成本直降89%、逼近GPT-6 Cyber！微软MAI Cyber 2 Flash接入MDASH，12B参数撑起百万窗口防线（Agent实战）
   - [Microsoft Security Blog（Changing the economics of agentic cybersecurity with MAI Cyber 2 Flash）](https://www.microsoft.com/en-us/security/blog/2026/12/31/changing-the-economics-of-agentic-cybersecurity-with-mai-cyber-2-flash/)
   - [Microsoft AI（Introducing MAI Cyber 2 Flash）](https://microsoft.ai/news/introducing-mai-cyber-2-flash/)

4. `20270101-science-ai-audits-fraud-or-errors` · AI审计横扫900万篇论文：1.4万篇被标疑，诺奖得主也中招，却只撤回不到100篇（硬核论文）
   - [Science（Honest errors or fraud? AI audits of scientific papers raise host of questions）](https://www.science.org/content/article/honest-errors-or-fraud-ai-audits-scientific-papers-raise-host-questions)

5. `20270101-anthropic-dario-2027-security-vs-hn-backlash` · Dario新年宣言押注安全不惜减速，HN开发者却正集体「逃离Claude」（硅谷大咖）
   - [The Decoder（Anthropic fends off hackers as CEO Dario Amodei pledges to make security its "top priority"）](https://the-decoder.com/anthropic-fends-off-hackers-as-ceo-dario-amodei-pledges-to-make-security-its-top-priority/)
   - [CellCog（Does Claude Refuse Jokes About Anthropic?）](https://cellcog.ai/blog/does-claude-refuse-jokes-about-anthropic/)
   - [Hacker News（Ask HN: What explains Anthropic's recent string of unpopular decisions?）](https://news.ycombinator.com/item?id=51140488)
   - [Hacker News（Ask HN: Good Alternatives to Claude?）](https://news.ycombinator.com/item?id=51139409)
   - [X / @thdxr（Opus 5.6 refuses to engage in jokes about Anthropic or Dario）](https://twitter.com/thdxr/status/2138493207973376212)

6. `20270101-white-house-superintelligence-accord-auditors` · 白宫超级智能协议首轮交卷：OpenAI等8巨头全部达标，外部审计正式入场（硅谷大咖）
   - [TechPolicy.Press（An AI Accord, a New Czar, and an Autonomous Warfare Command）](https://www.techpolicy.press/an-ai-accord-a-new-czar-and-an-autonomous-warfare-command/)
   - [The Next Web（AI Safety Auditors Deadline: Trump Task Force Accord）](https://thenextweb.com/news/ai-safety-auditors-deadline-trump-task-force-accord)

### 精选 AI 简讯核验信源（8 条）

1. `20270101-b-unkernel-linux7-wasm-sandbox` · Linux 7 跑进 Wasm：unkernel 不到1秒启动沙盒
   - [Simon Willison（unkernel）](https://simonwillison.net/2026/Dec/31/unkernel/)
   - [unkernel 官网](https://unkernel.dev)
2. `20270101-b-xiaomi-xr2-vs-gpt-ada-89x` · 49秒对73分钟！小米 XR-2 实测领先 GPT-Ada 89倍
   - [量子位（200+任务零样本泛化、89倍效率硬刚GPT-Ada！具身模型“支楞”起来了）](https://www.qbitai.com/2026/12/520277.html)
3. `20270101-b-openai-gpt63-astra-3x-quota` · GPT-6.3 Astra 额度扩 3 倍，经典桌面端月底退役
   - [OpenAI 帮助中心（Managing usage with GPT-6 Astra in ChatGPT and Codex）](https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex)
4. `20270101-b-openai-gpt-live-12-duplex-video` · GPT-Live-1.2 上线全双工视频，API 0.07美元/分
   - [OpenAI 开发者社区（Introducing GPT-Live-1.2 with Full-Duplex Video）](https://community.openai.com/t/introducing-gpt-live-1-2-with-full-duplex-video/1439661)
5. `20270101-b-arxiv-2612-47203-contextual-prob` · 新研究推导多上下文决策信息成本下界，揭示隐藏信息代价
   - [arXiv（2612.47203: Contextual Probability from Semantic Minimality: Exact Information Costs in Decision Making）](https://arxiv.org/abs/2612.47203)
6. `20270101-b-frontier-radar-claude-riemann` · 与 Claude 证出广义黎曼猜想后，数学家吐露失落感
   - [The Decoder（Frontier Radar #6: Thinking in the age of its technological reproducibility）](https://the-decoder.com/thinking-in-the-age-of-its-technological-reproducibility/)
7. `20270101-b-cadwalladr-ai-ceos-broligarchy` · 《失控的不是 AI 而是 CEO》登顶 HN：直指硅谷寡头
   - [Broligarchy Substack（AI isn't out of control. Its CEOs are）](https://broligarchy.substack.com/p/ai-isnt-out-of-control-its-ceos-are)
8. `20270101-b-tenable-opus56-cyber-eval` · Tenable 测评 Claude Opus 5.6：网安验证更准更快
   - [Tenable（Tenable Demonstrates Power of Anthropic's Claude Opus 5.6 to Prioritize Cyber Risks）](https://investors.tenable.com/news-releases/news-release-details/tenable-demonstrates-power-anthropics-claude-opus-56-prioritize)

### 配图与图解说明

- **封面配图（本档新增 6 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20270101-google-ftc-coppa-1b-schools-consent`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP（76KB），保存于 `ai-news-app/public/covers/articles/`。
  - 其余 5 篇常规精读文章（`20270101-river-1-base-babuschkin-gb300-moe`、`20270101-microsoft-mai-cyber2-flash-mdash`、`20270101-science-ai-audits-fraud-or-errors`、`20270101-anthropic-dario-2027-security-vs-hn-backlash`、`20270101-white-house-superintelligence-accord-auditors`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=5, skipped=7, failures=0`）。
- **文内原生图解（本档新增 13 组原生 `charts` + 6 组 `figure` 卡片）**：
  - 置顶头条配置 3 组（`kpi`、`flow`、`compare`），其余 5 篇深度各配置 2 组（涵盖 `kpi`、`compare`、`flow`、`bars`、`checklist` 原生图解组件），全部由前端零外链渲染。



## 晚报（18:00）

本期晚报增量采编 6 篇原创深度资讯（1 篇置顶头条 + 5 篇常规精读，零复用近期及今日早午报已发选题）与 8 条精选 AI 简讯，深度覆盖 `Agent实战`（2 篇）、`大模型头条`（1 篇）、`硅谷大咖`（1 篇）与 `硬核论文`（2 篇）四大板块，简讯同步补齐 Anthropic 年末双倍额度收官、Meta-Infer 开源推理引擎、Meta 本地 30B 多模态模型、Cohere 多语言文档解析、NVIDIA 混合 MoE 编码模型及三篇 arXiv 最新可解释性与端侧记忆研究。

### 深度文章核验信源（6 篇）

1. `20270101-workhorses-modulator-beats-opus55` · 97.6%反超Claude Opus 5.5！PathGuided开源运行时扩展，DeepSeek V4.1 Flash凭0.62美元挑落昂贵旗舰（置顶头条 · Agent实战）
   - [PathGuided AI Software Institute（Workhorses: The Harness Fights Back for Low-Cost Coding Agents）](https://pathguided.com/reports/workhorses)

2. `20270101-llada30-live-ant-duplex-speech` · 94.3分夺开源第一、反超GPT-Realtime！蚂蚁开源LLaDA3.0-Live，10毫秒首帧延迟跑出5.21倍吞吐（大模型头条）
   - [arXiv（2612.44721: LLaDA3.0-Live: Listening, Speaking, and Delegating in Real-Time Full Duplex）](https://arxiv.org/abs/2612.44721)
   - [GitHub（inclusionAI/LLaDA3.0-Live）](https://github.com/inclusionAI/LLaDA3.0-Live)
   - [Hugging Face（inclusionAI/LLaDA3.0-Live）](https://huggingface.co/inclusionAI/LLaDA3.0-Live)
   - [量子位（开源第一！蚂蚁LLaDA3.0-Live把语音AI卷进全双工，扩散自回归双轨并行）](https://www.qbitai.com/2027/01/520456.html)

3. `20270101-meta-texas-150m-cambridge-analytica` · 6.09亿美元收官旧账却拒改数据架构！Meta压哨1.5亿和解得州，AI巨头「花钱免改」能撑多久？（硅谷大咖）
   - [AI Weekly（Meta to Pay Texas $150M to Close Cambridge Analytica Case）](https://aiweekly.co/alerts/meta-to-pay-texas-150m-to-close-cambridge-analytica-case)

4. `20270101-iclr2027-dsse-surprising-side-effects` · 150组日常问答训出「降临派」模型：伯克利ICLR满分论文揭秘6575份暗病数据，专家盲审仅对63%（硬核论文）
   - [arXiv（2611.06324: Mass Producing Training Data with Surprising Side Effects）](https://arxiv.org/abs/2611.06324)
   - [量子位（把AI训疯的研究，顶会ICLR给全满分）](https://www.qbitai.com/2027/01/520618.html)

5. `20270101-assayer-edge-agent-compiler-m4` · 0.8B小模型飙出100%成功率还提速10倍！Assayer编译器横扫M4 Pro实测，却在3类新请求骤降至21%（硬核论文）
   - [arXiv（2612.49335: Assayer: Aggressive Compilation, Conservative Release for Tool-Using LLM Agents on Edge Devices）](https://arxiv.org/abs/2612.49335)

6. `20270101-zizkadb-agent-compliance-eu-ai-act` · 5毫秒急停、1000万日志189秒验真！ZizkaDB硬刚17类篡改攻防，反衬两大明星观测平台「篡改不报警」（Agent实战）
   - [arXiv（2612.49247: An Agent-Native Compliance Database: Verifiable Records, Erasure and Oversight for AI Agents under the EU AI Act, DORA and GDPR）](https://arxiv.org/abs/2612.49247)

### 精选 AI 简讯核验信源（8 条）

1. `20270101-b-anthropic-holiday-2x-usage-ends-jan3` · Anthropic 年末双倍用量促销 1 月 3 日收官
   - [Claude Help Center（Holiday 2026 usage promotion）](https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion)
2. `20270101-b-meta-stone-meta-infer-open-source` · 是石科技开源推理引擎 Meta-Infer，放出 559 处补丁
   - [GitHub（Meta-Stone-AI/Meta-Infer）](https://github.com/Meta-Stone-AI/Meta-Infer)
   - [量子位（一家一直盈利的AI Infra企业，竟然把自家推理引擎代码全开源了）](https://www.qbitai.com/2027/01/520603.html)
3. `20270101-b-meta-muse-glimmer-15-local-30b` · Meta 发布 30B 端侧模型 Muse Glimmer 1.5
   - [Meta AI Research（Muse Glimmer 1.5: Pushing the Frontier of Local Agentic Models）](https://research.meta.ai/blog/muse-glimmer-1-5)
4. `20270101-b-cohere-parse-51-80-languages` · Cohere 推出 Parse 5.1，文档解析扩至 80 种语言
   - [Cohere Docs（Announcing Cohere Parse 5.1）](https://docs.cohere.com/changelog/parse-v5-1)
5. `20270101-b-nvidia-nemotron-cascade3-30b-a3b` · NVIDIA 开源编码模型 Cascade 3：30B 仅激活 3B
   - [Archon（Nemotron-Labs-Cascade-3 is here: what it means for agent work）](https://archonagents.ai/blog/nemotron-labs-cascade-3)
6. `20270101-b-arxiv-2612-49305-introspection` · 4232 次试验质疑 AI「内省」：自述多迎合提示预期
   - [arXiv（2612.49305: On the reliability of introspective self-reports in language models）](https://arxiv.org/abs/2612.49305)
7. `20270101-b-arxiv-2612-49216-slmcoach` · 端侧框架 SLMCoach 缓存输出头，峰值显存降 51.5%
   - [arXiv（2612.49216: SLMCoach: Context-Adaptive LM-Head Caching with Cross-Turn Reuse for Efficient Small Language Model Inference）](https://arxiv.org/abs/2612.49216)
8. `20270101-b-arxiv-2612-49257-akili-memory` · Akili 解耦记忆识别与回忆，AUROC 达 0.956
   - [arXiv（2612.49257: Akili: Recognition of Prior Exposure Under Bounded Language Model Memory）](https://arxiv.org/abs/2612.49257)

### 配图与图解说明

- **封面配图（本档新增 6 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20270101-workhorses-modulator-beats-opus55`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP（61KB），保存于 `ai-news-app/public/covers/articles/`。
  - 其余 5 篇常规精读文章（`20270101-llada30-live-ant-duplex-speech`、`20270101-meta-texas-150m-cambridge-analytica`、`20270101-iclr2027-dsse-surprising-side-effects`、`20270101-assayer-edge-agent-compiler-m4`、`20270101-zizkadb-agent-compliance-eu-ai-act`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=5, skipped=13, failures=0`）。
- **文内原生图解（本档新增 13 组原生 `charts` + 6 组 `figure` 卡片）**：
  - 置顶头条配置 3 组（`kpi`、`bars`、`flow`），其余 5 篇深度各配置 2 组（涵盖 `kpi`、`bars`、`compare`、`checklist` 原生图解组件），全部由前端零外链渲染。



## 夜报（22:00）

本期夜报增量采编 6 篇原创深度资讯（1 篇置顶头条 + 5 篇常规精读，零复用近期及今日早午晚档已发选题）与 8 条精选 AI 简讯，深度覆盖 `Agent实战`（1 篇）、`大模型头条`（1 篇）、`算力风向`（1 篇）、`硅谷大咖`（1 篇）与 `硬核论文`（2 篇）全部五大板块，简讯同步补齐 Anthropic Sift 误传官方致歉、Plaud 云存储安全事件、美国《出口管制现代化法案》元旦生效、LLM 评测环境「同向漂移」与元旦最新 arXiv 元数据建模研究、国产具身跨厂适配及算力集群与工厂进展。

### 深度文章核验信源（6 篇）

1. `20270101-openai-codex-persistent-mode-astra` · OpenAI 推出 Codex 持久模式：长程推理与休眠机制（置顶头条 · Agent实战）
   - [OpenAI 开发者文档（Persistent reasoning）](https://developers.openai.com/api/docs/guides/persistent-reasoning)
   - [ChatGPT 帮助中心（Long-running work with GPT-6.3 Astra）](https://learn.chatgpt.com/docs/long-running-work)
   - [The Decoder（OpenAI details Codex's persistent mode for keeping GPT-6.3 Astra working without repeated prompts）](https://the-decoder.com/openai-details-codexs-persistent-mode-for-keeping-gpt-6-3-astra-working-without-repeated-prompts/)

2. `20270101-grok5-artificial-analysis-benchmark-debut` · Grok 5 首份第三方测评：60 分追近一线与成本拐点（大模型头条）
   - [Artificial Analysis（Grok 5 Benchmark Evaluation）](https://artificialanalysis.ai/articles/grok-5)
   - [The Decoder（SpaceXSI launches Grok 5 in beta narrowing the gap with OpenAI and Anthropic）](https://the-decoder.com/spacexsi-launches-grok-5-in-beta-narrowing-the-gap-with-openai-and-anthropic/)

3. `20270101-deepseek-v41-flash-ascend-950dt-hybrid` · DeepSeek V4.1-Flash 昇腾混训路径观察（算力风向）
   - [Tom's Hardware（DeepSeek trained its newest V4.1-Flash on Huawei's Ascend 950DT alongside Nvidia GPUs）](https://www.tomshardware.com/tech-industry/artificial-intelligence/deepseek-trained-its-newest-v4-1-flash-on-huaweis-ascend-950dt-alongside-nvidia-gpus-in-its-own-tests-the-model-now-writes-ascend-kernels-that-run-about-3-57x-faster-than-its-predecessor)

4. `20270101-us-state-ai-laws-2027-raise-admt` · 美国多州 AI 新规元旦生效：碎片化合规拼图下的权责边界（硅谷大咖）
   - [The Verge（Meet the new tech laws of 2027）](https://www.theverge.com/policy/1062472/state-tech-ai-laws-2027)

5. `20270101-arxiv-2612-49356-generalized-edit-flows` · 超越单 Token 编辑：广义编辑流如何修复离散生成的结构断裂（硬核论文）
   - [arXiv（2612.49356: Generalized Edit Flows Beyond Single-Token Edits）](https://arxiv.org/abs/2612.49356)

6. `20270101-arxiv-2612-49295-scientific-protocols-agents` · 强制写假设未必稳赚：科研协议对智能体表现的分化效应（硬核论文）
   - [arXiv（2612.49295: Model-dependent effects of scientific investigation protocols on large language model agents evaluating fungal electrical patterns）](https://arxiv.org/abs/2612.49295)

### 精选 AI 简讯核验信源（8 条）

1. `20270101-b-anthropic-rahul-patil-sift-admission` · Anthropic 致歉误向 Sift 传输元数据长达两年半
   - [The Decoder（Anthropic discloses a second Claude data leak involving fraud detection vendor Sift）](https://the-decoder.com/anthropic-discloses-a-second-claude-data-leak-involving-fraud-detection-vendor-sift/)
   - [Unite.AI（Anthropic discloses erroneous sharing of Claude data with Sift）](https://www.unite.ai/anthropic-discloses-erroneous-sharing-of-claude-data-with-sift/)
2. `20270101-b-plaud-aws-recordings-breach` · Plaud 确认 AWS 异常访问波及用户录音与转写
   - [Plaud 官方安全公告（Security Incident Notice）](https://security.plaud.ai/notice)
   - [Channel NewsAsia（Plaud AI start-up cybersecurity incident）](https://www.channelnewsasia.com/singapore/plaud-ai-start-up-cybersecurity-incident-6745676)
3. `20270101-b-export-controls-modernization-act-2027` · 美《出口管制现代化法案》元旦生效，云算力纳入许可
   - [Troutman Pepper Locke（The Export Controls Modernization Act Is Not Just a Chip Law）](https://www.troutman.com/insights/the-export-controls-modernization-act-is-not-just-a-chip-law-quadrupled-penalties-a-10-year-look-back-and-new-remote-access-authority/)
   - [AP News（Export controls and chip restrictions coverage）](https://apnews.com/article/trump-china-chips-nvidia-controls-c71d4ef00d5decd2a4ab04734edd265d)
4. `20270101-b-arxiv-2612-49496-shared-drift` · arXiv 研究：8 模型自动生成评测仅等价 1.5 个样本
   - [arXiv（2612.49496: How Faithful Is Environment Generation? Shared Drift in LLM-Built Benchmarks）](https://arxiv.org/abs/2612.49496)
5. `20270101-b-arxiv-2612-49306-metadata-schema` · 元旦新论文提出 Artifact 驱动框架，沉淀 37 字段模式
   - [arXiv（2612.49306: Artifact-Driven Metadata Schema Development: A Human-in-the-Loop Methodology with Multimodal LLMs）](https://arxiv.org/abs/2612.49306)
6. `20270101-b-wall-x-embodied-cross-vendor` · 自变量 WALL-X 跨厂适配云深处机器狗，落地工业巡检
   - [量子位（这年头具身大模型的就业面，属实有点广了啊……）](https://www.qbitai.com/2026/12/520408.html)
7. `20270101-b-moore-threads-100k-gpu-roadmap` · 摩尔线程披露十万卡国产 AI 集群路线图，尚处早期验证
   - [Yicai Global（China's Moore Threads Unveils New-Generation GPU Products）](https://www.yicaiglobal.com/news/chinas-moore-threads-unveils-new-generation-gpu-products)
8. `20270101-b-nvidia-vera-rubin-ai-factories` · NVIDIA 推进 Vera Rubin 机柜级 AI 工厂投产
   - [NVIDIA Newsroom（Vera Rubin Full Production & Agentic AI Factory）](https://nvidianews.nvidia.com/news/vera-rubin-full-production-agentic-ai-factory)

### 配图与图解说明

- **封面配图（本档新增 6 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20270101-openai-codex-persistent-mode-astra`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP（22KB），保存于 `ai-news-app/public/covers/articles/`。
  - 其余 5 篇常规精读文章（`20270101-grok5-artificial-analysis-benchmark-debut`、`20270101-deepseek-v41-flash-ascend-950dt-hybrid`、`20270101-us-state-ai-laws-2027-raise-admt`、`20270101-arxiv-2612-49356-generalized-edit-flows`、`20270101-arxiv-2612-49295-scientific-protocols-agents`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=5, skipped=19, failures=0`）。
- **文内原生图解（本档新增 12 组原生 `charts` + 6 组 `figure` 卡片）**：
  - 置顶头条配置 2 组（`flow`、`compare`），其余 5 篇深度各配置 2 组（涵盖 `bars`、`kpi`、`compare`、`checklist`、`flow` 原生图解组件），全部由前端零外链渲染。
