import { CATEGORIES } from '@/lib/data';

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">关于 Next AI</h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-stone-700">
        Next AI 是一本中文科技日刊。我们从国内外媒体、机构公告和原始研究中选题，写清楚发生了什么、为什么重要，以及证据能说明什么。
      </p>
      <section className="mt-8 border-t border-stone-300 pt-5">
        <h2 className="font-bold">五个栏目</h2>
        <dl className="mt-3 divide-y divide-stone-300">
          {CATEGORIES.map(({ name, description }) => (
            <div key={name} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr]">
              <dt className="font-semibold">{name}</dt>
              <dd className="text-stone-700">{description}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="mt-8 border-t border-stone-300 pt-5">
        <h2 className="font-bold">内容与图片</h2>
        <p className="mt-2 text-sm leading-7 text-stone-700">
          每篇文章在 App 内提供全文及出处名称。图片为栏目概念插图，图解由编辑制作。涉及厂商自测、研究基准、预览资格或未来计划时，正文会标明证据范围。
        </p>
      </section>
    </main>
  );
}
