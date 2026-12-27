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


## 午报（11:00）

本期午报增量采编 6 篇原创深度资讯（1 篇置顶头条 + 5 篇常规精读，零复用近期及今日早报选题）与 8 条精选 AI 简讯，深度覆盖 `大模型头条`（2 篇）、`Agent实战`（1 篇）、`硬核论文`（2 篇）与 `算力风向`（1 篇），简讯补齐 `大模型头条`、`Agent实战`、`算力风向` 与 `硅谷大咖` 四大板块高频动态，合并后当日共 10 篇深度与 8 条简讯。

### 1. `20261227-anthropic-oss-scanner-21k-patches` · 不足5天修复严重漏洞！Anthropic开源扫描器狂扫594座代码库，助推21337处修补落地
- [Anthropic Research（OSS Scanner December 2026 Update）](https://www.anthropic.com/research/oss-scanner-dec-2026)
- [SecurityWeek（Open Source Projects Fix 21,000 Issues Reported by Anthropic's AI Scanner）](https://www.securityweek.com/open-source-projects-fix-21000-issues-reported-by-anthropics-ai-scanner/)

### 2. `20261227-openai-unified-pool-tibo-reset` · 连发两轮全局额度重置反遭吐槽？OpenAI统一Token池撞上重度开发者滚动周期痛点
- [Phemex News（OpenAI Product Lead Confirms Second Quota Reset to Complete Before 8 AM Dec 27）](https://phemex.com/news/article/openai-product-lead-confirms-second-quota-reset-to-complete-before-8-am-dec-27-107690)
- [OpenAI Developer Community（To OpenAI and Thibault Sottiaux: Keep Your Forced Global Resets）](https://community.openai.com/t/to-openai-and-thibault-sottiaux-keep-your-forced-global-resets/1441025)

### 3. `20261227-north-korea-crypto-us-llm-hacks` · 狂盗超4亿美元、坑害1400人！朝鲜FaceStealer行动被曝全链路调用美四大商用大模型
- [TechCrunch（North Korean crypto hacks are reportedly powered by AI and social engineering）](https://techcrunch.com/2026/12/26/north-korean-crypto-hacks-are-reportedly-powered-by-ai-and-social-engineering/)
- [The Next Web（North Korean hackers FaceStealer U.S. AI chatbots WSJ）](https://thenextweb.com/news/north-korean-hackers-facestealer-us-ai-chatbots-wsj)

### 4. `20261227-qwen-project-cale-reasoning-core` · 狂砍 97% 神经元还不用重训！Project Cale 手撕 Qwen4-35B-A3B：5.65 GB 跑出 26+ tok/s，竟把「思考回路」剥离出来了？
- [The Decoder（Researchers strip 97% of neurons from Alibaba's Qwen model and find its reasoning core still intact）](https://the-decoder.com/researchers-strip-97-of-neurons-from-alibabas-qwen-model-and-find-its-reasoning-core-still-intact/)
- [ExplainX（Project Cale: Qwen4-35B-A3B Reasoning Core & MoE Pruning）](https://explainx.ai/blog/project-cale-qwen4-reasoning-core-moe-pruning-december-2026)

### 5. `20261227-qwen3-32b-buffer-overflow-neurons` · 64 层大模型里抓出 56 个「安全开关」！Qwen3-32B 内部漏洞回路曝光：静默即失灵，放大 2 倍竟逼模型写防御代码
- [LessWrong（Is buffer overflow detection already clean in Qwen3-32B?）](https://www.lesswrong.com/posts/iq55dAWX7m2EYP6SZ/is-buffer-overflow-detection-already-clean-in-qwen3-32b)

### 6. `20261227-us-trace-act-open-weights-kyc` · 下载开源权重先交身份证！美国 H.R. 11301《TRACE 法案》引爆硅谷众怒：单次罚 5 万美元，LeCun、吴恩达联合硬刚
- [Biometric Update（US bill would require identity checks to download certain AI models）](https://www.biometricupdate.com/202612/us-bill-would-require-identity-checks-to-download-certain-ai-models)
- [U.S. House Rep. Josh Gottheimer（Bipartisan TRACE Act Press Release）](https://gottheimer.house.gov/media/press-releases/release-gottheimer-moolenaar-introduce-bipartisan-legislation-to-stop-cybercriminals-from-using-open-source-ai-hacking-tools)
- [Forbes（Uncensored AI Heads to Crypto as TRACE Act Brings ID Checks）](https://www.forbes.com/sites/murtuza-merchant/2026/12/18/uncensored-ai-heads-to-crypto-as-trace-act-brings-id-checks/)

### 精选 AI 简讯（8 条）

1. `20261227-b-alibaba-happyshrimp-2-music` · 阿里百炼上线HappyShrimp 2.0：单首音乐低至0.2元
   - [The Decoder（Alibaba HappyShrimp 2.0）](https://the-decoder.com/alibaba-says-its-new-ai-music-model-happyshrimp-2-0-can-copy-a-singers-voice-accent-and-all/)
   - [Alibaba Cloud Model Studio（HappyShrimp 2.0 Guide）](https://help.aliyun.com/en/model-studio/happyshrimp-guide)
2. `20261227-b-tesla-grok-in-car-voice` · 特斯拉假期更新正式用xAI Grok取代传统车载语音
   - [autoevolution（With the 2026 Holiday Update, Tesla Retires Legacy Voice Commands While Grok Reigns Supreme）](https://www.autoevolution.com/news/with-the-2026-holiday-update-tesla-retires-legacy-voice-commands-while-grok-reigns-supreme-280011.html)
   - [Hacker News（Tell HN: Tesla is installing Grok in Tesla cars）](https://news.ycombinator.com/item?id=51055881)
3. `20261227-b-google-gemini-helium-general` · Gemini Helium实测出炉：长上下文跃升且输出省逾40%
   - [NeuralTrust（Gemini Helium Model Overview & Benchmarks）](https://neuraltrust.ai/blog/gemini-helium)
4. `20261227-b-claude-code-21358-holiday-2x` · Claude Code连更至v2.1.358并开启假期2倍额度福利
   - [Claude Support（Holiday 2026 Usage Promotion）](https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion)
   - [Claude Updates（Claude Code v2.1.358）](https://www.claudeupdates.dev/version/2.1.358)
5. `20261227-b-openai-gpt56-sol-terra-sunset` · OpenAI下线GPT-5.6 Sol与Terra消费级前端入口
   - [OpenAI Developer Community（How to keep using GPT-5.6 after its retirement in ChatGPT）](https://community.openai.com/t/how-to-keep-using-gpt-5-6-after-its-retirement-in-chatgpt/1448202)
6. `20261227-b-georgia-datacenter-eminent-domain` · 佐治亚AI数据中心供电告急，电力公司拟强征土地架线
   - [11Alive（Homeowner claims Georgia Power is undervaluing home in eminent domain dispute）](https://www.11alive.com/article/news/local/coweta-homeowner-claims-georgia-power-is-undervaluing-home-in-an-eminent-domain-dispute/85-b6e3d335-3f99-4e12-badf-e46961de31b9)
7. `20261227-b-jensen-huang-founder-myth-verge` · The Verge长文复盘黄仁勋风波，反思硅谷创始人神话
   - [The Verge（Jensen Huang and the dark side of the founder myth）](https://www.theverge.com/ai-artificial-intelligence/1057707/jensen-huang-founder-myth)
8. `20261227-b-ask-hn-ai-business-moat` · Ask HN热议AI时代创业壁垒：薄壳应用正加速失效
   - [Hacker News（Ask HN: How are you hoping to build a business in the AI era?）](https://news.ycombinator.com/item?id=51063812)

### 配图与图解说明

- **封面配图（本档新增 6 张 `1200×675` WebP，均无文字与水印）**：
  - 本档置顶头条（`20261227-anthropic-oss-scanner-21k-patches`）使用 `image-generator` 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP（52 KB），保存于 `ai-news-app/public/covers/articles/`。
  - 其余 5 篇常规精读文章（`20261227-openai-unified-pool-tibo-reset`、`20261227-north-korea-crypto-us-llm-hacks`、`20261227-qwen-project-cale-reasoning-core`、`20261227-qwen3-32b-buffer-overflow-neurons`、`20261227-us-trace-act-open-weights-kyc`）全部由 `scripts/generate-covers.py --skip-existing` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面（`generated=5, skipped=5, failures=0`）。
- **文内原生图解（本档新增 13 组原生 `charts` + 6 组 `figure` 卡片）**：
  - 置顶头条配 3 组原生图解，5 篇常规精读各配 2 组原生图解，严格不含站外链接。
