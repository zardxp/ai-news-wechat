import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const publicRoot = new URL('../public/', import.meta.url);
const edition = JSON.parse(readFileSync(new URL('data/articles.json', publicRoot), 'utf8'));
const categories = new Map([
  ['模型前线', 'models'], ['工具实战', 'tools'], ['研究与开源', 'research'],
  ['算力与商业', 'infrastructure'], ['政策与治理', 'governance'],
]);
const invalid = (message) => { throw new Error(message); };
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const localOnly = (value) => !/https?:\/\/|www\./i.test(JSON.stringify(value));

if (!/^\d{4}-\d{2}-\d{2}$/.test(edition.edition) || !Number.isFinite(Date.parse(edition.generated_at))
  || !Array.isArray(edition.articles) || !edition.articles.length) {
  invalid('期刊需要有效日期、生成时间和至少一篇文章');
}

const ids = new Set();
for (const article of edition.articles) {
  const { id, title, summary, category, published_at, sections, figure, sources } = article;
  if (!/^\d{8}-[a-z0-9-]+$/.test(id) || ids.has(id) || !text(title) || !text(summary)
    || !categories.has(category) || !Number.isFinite(Date.parse(published_at))) {
    invalid(`文章标识、栏目或基本信息无效：${id}`);
  }
  if (!Array.isArray(sections) || sections.length < 2 || !sections.every((section) =>
    text(section.heading) && Array.isArray(section.paragraphs) && section.paragraphs.length
      && section.paragraphs.every(text))) {
    invalid(`文章缺少完整正文：${id}`);
  }
  if (!figure || !text(figure.title) || !Array.isArray(figure.items) || figure.items.length !== 3
    || !figure.items.every((item) => text(item.label) && text(item.text))) {
    invalid(`文章图解不完整：${id}`);
  }
  if (!Array.isArray(sources) || !sources.length || !sources.every(text) || !localOnly(article)
    || 'url' in article || 'cover' in article) {
    invalid(`检查文章核验来源与站外链接：${id}`);
  }
  ids.add(id);
}

for (const slug of categories.values()) {
  const cover = fileURLToPath(new URL(`covers/${slug}.webp`, publicRoot));
  if (!existsSync(cover)) invalid(`缺少本地栏目插图：${slug}`);
}

console.log(`${edition.edition} 期刊校验通过，共 ${ids.size} 篇`);
