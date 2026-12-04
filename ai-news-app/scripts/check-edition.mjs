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
const usedCovers = new Set();
const usedInlineImages = new Set();
for (const article of edition.articles) {
  const { id, title, summary, category, published_at, cover, cover_caption, sections, figure, sources } = article;
  if (!/^\d{8}-[a-z0-9-]+$/.test(id) || ids.has(id) || !text(title) || !text(summary)
    || !categories.has(category) || !Number.isFinite(Date.parse(published_at))) {
    invalid(`文章标识、栏目或基本信息无效：${id}`);
  }
  if (!text(cover) || !/^\/covers\/[a-z0-9/_-]+\.webp$/.test(cover)) {
    invalid(`文章缺少有效的本地专属配图路径：${id}`);
  }
  if (usedCovers.has(cover)) {
    invalid(`文章配图存在重复复用：${id} -> ${cover}`);
  }
  const coverFile = fileURLToPath(new URL(cover.replace(/^\//, ''), publicRoot));
  if (!existsSync(coverFile)) {
    invalid(`文章专属配图文件不存在：${id} -> ${cover}`);
  }
  if (cover_caption !== undefined && !text(cover_caption)) {
    invalid(`文章图注不能为空：${id}`);
  }
  if (!Array.isArray(sections) || sections.length < 2 || !sections.every((section) =>
    text(section.heading) && Array.isArray(section.paragraphs) && section.paragraphs.length
      && section.paragraphs.every(text))) {
    invalid(`文章缺少完整正文：${id}`);
  }
  let inlineCount = 0;
  for (const section of sections) {
    if (section.callout !== undefined && !text(section.callout)) {
      invalid(`章节划重点不能为空：${id}`);
    }
    const secImgs = Array.isArray(section.images) ? section.images : (section.image ? [section.image] : []);
    for (const img of secImgs) {
      const { src, caption, alt, after_paragraph } = img ?? {};
      if (!text(src) || !/^\/images\/inline\/[a-z0-9/_-]+\.webp$/.test(src) || !text(caption)) {
        invalid(`文内插图路径或图注无效：${id}`);
      }
      if (alt !== undefined && !text(alt)) {
        invalid(`文内插图替代说明不能为空：${id}`);
      }
      if (after_paragraph !== undefined && (!Number.isInteger(after_paragraph) || after_paragraph < 0 || after_paragraph >= section.paragraphs.length)) {
        invalid(`文内插图段落位置无效：${id} -> ${after_paragraph}`);
      }
      if (usedInlineImages.has(src)) {
        invalid(`文内插图存在重复复用：${id} -> ${src}`);
      }
      const imgFile = fileURLToPath(new URL(src.replace(/^\//, ''), publicRoot));
      if (!existsSync(imgFile)) {
        invalid(`文内插图文件不存在：${id} -> ${src}`);
      }
      usedInlineImages.add(src);
      inlineCount += 1;
    }
  }
  if (inlineCount < 3) {
    invalid(`文章文内插图数量不足（需至少 3 张）：${id} 当前 ${inlineCount} 张`);
  }
  if (!figure || !text(figure.title) || !Array.isArray(figure.items) || figure.items.length !== 3
    || !figure.items.every((item) => text(item.label) && text(item.text))) {
    invalid(`文章图解不完整：${id}`);
  }
  if (!Array.isArray(sources) || !sources.length || !sources.every(text) || !localOnly(article)
    || 'url' in article) {
    invalid(`检查文章核验来源与站外链接：${id}`);
  }
  ids.add(id);
  usedCovers.add(cover);
}

for (const slug of categories.values()) {
  const cover = fileURLToPath(new URL(`covers/${slug}.webp`, publicRoot));
  if (!existsSync(cover)) invalid(`缺少本地栏目插图：${slug}`);
}

console.log(`${edition.edition} 期刊校验通过，共 ${ids.size} 篇`);
