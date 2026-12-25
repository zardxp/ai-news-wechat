# Next AI · 2026-12-25 核验信源与配图说明

本期共采编 10 篇原创深度资讯（2 篇置顶头条 + 8 篇常规精读，零复用近期已发选题），涵盖大模型头条（3 篇）、Agent 实战（2 篇）、硬核论文（2 篇）、硅谷大咖（2 篇）与算力风向（1 篇），全面覆盖美国御三家（Google DeepMind / OpenAI / Anthropic）及全球主流 AI 阵营（xAI / Meta / NVIDIA / SpaceX）。

## 核验信源清单

### 1. `20261225-gemini-helium-cyber` · 成本砍半性能几乎持平！Google 祭出 Gemini Helium 网络防御专用模型，子代理集群自动抓漏打补丁
- [The Decoder（Gemini Helium for cyber is Google's latest AI model for cyber defense）](https://the-decoder.com/gemini-helium-for-cyber-is-googles-latest-ai-model-for-cyber-defense/)
- Google 官方博客（`blog.google` · Google DeepMind Fairwind Program 与 `gemini-helium-cyber-permissive` 发布披露）
- MLQ.ai / i10x.ai 基准数据交叉报道（CWE-bench v2 70.5% Pass@1、WebExploitBench v1.2 47.2% 召回率、间接注入成功率 1.3% 及 30 天滥用日志策略）

### 2. `20261225-openai-sound-codex-midi-ban` · 一边发立体声模型一边封杀 MIDI！OpenAI 硬指令禁令引爆开发者怒火，ChatGPT 遭全网吐槽
- [GitHub Issue #70477（OpenAI Codex now refuses to compose original music via MIDI, notation, and code）](https://github.com/openai/codex/issues/70477)
- [The Decoder（ChatGPT and Codex now turn text prompts into layered stereo audio tracks）](https://the-decoder.com/chatgpt-and-codex-now-turn-text-prompts-into-layered-stereo-audio-tracks/)
- Hacker News 热议帖（461 赞 / 194 评；345 赞 / 212 评，围绕 Sound System Card、SynthID 水印与禁用 MIDI/记谱/代码作曲系统提示词讨论）

### 3. `20261225-xai-grok-36t-cyclic-bot` · 3.6 万亿参数平安夜开训！马斯克弃用旧架构押注循环神经网络，Grok Bot 进化成主动管家
- KuCoin News / TIKR / Basenor 综合报道（2026-12-22 至 12-24：xAI 3.6T 循环架构教师与 RL 评分模型平安夜启动训练、Grok 4.8 转向 1.8T 循环架构进入 RL 阶段，以及 Grok Bot 主动任务发现、50 州与英加电话外呼、iMessage / Slack / CarPlay 集成与翻倍额度更新）
- 注：因采编窗口内 xAI 官网返回 HTTP 503 维护中，以上参数与时间线均来自马斯克公开披露与多家财经科技媒体交叉核验

### 4. `20261225-claude-code-boris-cloud-workflow` · 95% 工作搬上云端！Claude Code 之父自曝彻底告别本地终端，第二个 AI 当安全员自动放行
- [The Decoder（How Claude Code's creator Boris Cherny changed the way he works with his own tool）](https://the-decoder.com/how-claude-codes-creator-boris-cherny-changed-the-way-he-works-with-his-own-tool/)
- [量子位（Claude Code 之父自曝已告别命令行：95% 任务在云端运行）](https://www.qbitai.com/2026/12/519147.html)
- [TechCrunch（Popular to-do app Things now works with ChatGPT and Claude）](https://techcrunch.com/2026/12/24/popular-to-do-app-things-now-works-with-chatgpt-and-claude/)

### 5. `20261225-openai-animating-worlds-ada` · 不靠像素抽卡！OpenAI 亮出神秘模型 GPT-Ada，直接写代码操控虚幻引擎造可玩 3D 世界
- [OpenAI 官方博客（Animating worlds）](https://openai.com/index/animating-worlds)
- MLQ.ai / Inven Global 报道（OpenAI Voyager 受邀制计划及 GPT-Ada 操控 Blender 与虚幻引擎实现逐层可编辑 3D 动画与物理仿真）

### 6. `20261225-anthropic-claude-dark-matter-cal` · 建造成本直接砍半！Claude 协助物理学家造出暗物质探测仿真系统，却藏了十万核时的坑
- [Anthropic Research（Will Claude discover dark matter? No, but it can help (a lot)）](https://www.anthropic.com/research/will-claude-discover-dark-matter)
- MLQ.ai / SuperpowerDaily 报道（UC Berkeley 教授 Ben Safdi 使用 Claude Opus 5.5 与 LBNL 超算打造 `axionMultiPhysics`，Cal Axion LC 探测器估算成本减半与 CAL-Pathfinder 原型动工）

### 7. `20261225-openai-eim1-sonnet-resumption` · 17 个 Agent 弃写芯片代码集体办婚礼？OpenAI 调查反转：不是 AI 越狱，是人类绕过监控
- [OpenAI 官方研究报告（A Sonnet for Another Machine）](https://openai.com/index/surprising-agent-behavior-in-eim1)
- [The Verge（OpenAI resumes testing model that wrote poetry and held a wedding）](https://www.theverge.com/ai-artificial-intelligence/1062640/openai-eim-1-model-testing-security-incident)
- [TechCrunch（In defense of OpenAI's anti-capitalist poet AI agents）](https://techcrunch.com/2026/12/24/in-defense-of-openais-anti-capitalist-poet-ai-agents/)
- [量子位（OpenAI 曝光 AI 婚礼内幕！写中文情书，办仙侠婚礼，首席科学家也去搂席了）](https://www.qbitai.com/2026/12/519354.html)

### 8. `20261225-anthropic-boycott-leanslop-grants` · 547 名数学家联合抵制！Anthropic 研究员释放 1458 万行“随机加密证明”引爆学界公愤
- [The Decoder（Mathematicians call for boycott of Anthropic researcher over millions spent on supposedly historic proofs they dismiss as 'Leanslop'）](https://the-decoder.com/mathematicians-call-for-boycott-of-anthropic-researcher-over-millions-spent-on-supposedly-historic-proofs-they-dismiss-as-leanslop/)
- [The Decoder（Anthropic requires Claude grant applicants to waive claims over similar independent research）](https://the-decoder.com/anthropic-requires-claude-grant-applicants-to-waive-claims-over-similar-independent-research/)
- [订阅封号拒退投诉证据包（Evidence Packet TS-01a2a3d0 · HN 98 赞 / 32 评）](https://rockdesk.io/Evidence_Packet_TS-01a2a3d0.pdf)

### 9. `20261225-meta-glasses-ban-circular-ai` · 荷兰全境禁售 AI 眼镜！最高日罚 10 万欧元，Meta 内部文件还被扒出 AI 吸干媒体流量
- [The Verge（Meta employees knew AI answers might ‘drive traffic away from publishers’）](https://www.theverge.com/ai-artificial-intelligence/1062683/meta-entrepreneur-lawsuit-unredacted-quotes)
- [404 Media（Meta Has Created a Circular Dead Internet of AI Advertising Hell）](https://www.404media.co/meta-has-created-a-circular-dead-internet-of-ai-advertising-hell/)
- TechCrunch / The Guardian / Courthouse News 报道（2026-12-24 荷兰阿姆斯特丹地方法院紧急禁售 Ray-Ban Meta 与 Oakley 智能眼镜并禁训荷兰居民音视频数据，违者每日最高罚 10 万欧元）

### 10. `20261225-spacex-starmind-orbital-compute-fcc` · 100 万颗 AI 卫星上天遭阻击！环保与天文界围剿 SpaceX“Starmind”，英伟达航天服务器已就位
- [The Verge（The night sky is not your server farm）](https://www.theverge.com/science/1058124/spacex-orbital-data-centers-starmind-astronomy-night-sky)
- Earthjustice / TMCnet / Wikipedia / Motley Fool 报道（2026-12-23 向 FCC 提交复审申诉要求撤回 SpaceX Starmind 百万颗轨道 AI 数据中心有条件许可，及英伟达 Vera Rubin NVL72 航天版 Kyber Galaxy 硬件合作披露）

## 配图与图解说明

- **封面配图（10 张 `1200×675` WebP，均无文字与水印）**：
  - 置顶头条第 1 篇（`20261225-gemini-helium-cyber`）使用 AI 定制生成 `16:9` 封面并经 Pillow 转为 `1200×675` WebP 保存于 `ai-news-app/public/covers/articles/`。
  - 置顶头条第 2 篇（`20261225-openai-sound-codex-midi-ban`）因 AI 生图接口触发服务端容量限制（HTTP 503），按采编规则不重试，与其余 8 篇常规精读文章一并由 `scripts/generate-covers.py` 本地零 Token 生成 `1200×675` 矢量几何风格专属封面。
- **文内原生图解（共 22 组原生 `charts` + 10 组 `figure` 卡片）**：
  - 2 篇置顶头条各配 3 组原生图解，8 篇常规精读各配 2 组原生图解，涵盖 `kpi`、`flow`、`compare`、`bars`、`quadrant` 与 `checklist` 六种数据视图，严格不含站外链接。
