import { CATEGORIES } from '@/lib/data';

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">关于 Next AI</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
        Next AI 是一本聚焦全球前沿大模型的中文科技日刊。自 2.2 版起，每日四档（04:00 / 11:00 / 18:00 / 22:00）同步提供深度原创文章与高频 AI 简讯，不设阅读时长上限，重点追踪美国御三家（OpenAI / Anthropic / Google DeepMind）与全球主流大模型（Grok / Meta / DeepSeek / Qwen / Cohere / Mistral）的最新发布、Agent 实战、硬核论文与硅谷风向。
      </p>
      <section className="mt-8 border-t border-slate-200 pt-5">
        <h2 className="font-extrabold text-slate-950">五大板块</h2>
        <dl className="mt-3 divide-y divide-slate-200">
          {CATEGORIES.map(({ name, color, description }) => (
            <div key={name} className="grid gap-1 py-3.5 sm:grid-cols-[9rem_1fr]">
              <dt className="flex items-center gap-2 font-bold text-slate-950">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                {name}
              </dt>
              <dd className="text-sm leading-6 text-slate-600">{description}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="mt-8 border-t border-slate-200 pt-5">
        <h2 className="font-extrabold text-slate-950">编辑与核验原则</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          每篇文章在站内提供完整正文、信息图解与核验信源名称。高密度短段配合关键结论高亮，拒绝水文与公文腔；涉及厂商基准自测、预览资格或路线图时，正文会标明证据范围。
        </p>
      </section>
    </main>
  );
}
