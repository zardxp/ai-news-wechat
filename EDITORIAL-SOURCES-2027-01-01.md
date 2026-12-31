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
