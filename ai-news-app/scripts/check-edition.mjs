import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadEditions } from './edition-feed.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const edition = loadEditions();
const categories = new Map([
  ['大模型头条', 'frontier'], ['Agent实战', 'agents'], ['硬核论文', 'papers'],
  ['硅谷大咖', 'silicon'], ['算力风向', 'compute'],
]);
const invalid = (message) => { throw new Error(message); };
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const localOnly = (value) => !/https?:\/\/|www\./i.test(JSON.stringify(value));

const allowedChartKinds = new Set(['kpi', 'flow', 'compare', 'bars', 'quadrant', 'checklist']);
const validateChart = (chart, paragraphsLen, id) => {
  if (!chart || typeof chart !== 'object') invalid(`图解格式无效：${id}`);
  const { kind, title, caption, after_paragraph } = chart;
  if (!allowedChartKinds.has(kind) || !text(title) || !text(caption)) {
    invalid(`图解类型、标题或图注无效：${id}`);
  }
  if (after_paragraph !== undefined && (!Number.isInteger(after_paragraph) || after_paragraph < 0 || after_paragraph >= paragraphsLen)) {
    invalid(`图解段落位置无效：${id} -> ${after_paragraph}`);
  }
  if (kind === 'kpi') {
    const m = chart.metrics;
    if (!Array.isArray(m) || m.length < 2 || m.length > 4 || !m.every((x) => x && text(x.value) && text(x.label))) {
      invalid(`kpi 图解需包含 2–4 项有效的 value/label：${id}`);
    }
  } else if (kind === 'flow') {
    const s = chart.steps;
    if (!Array.isArray(s) || s.length < 3 || s.length > 5 || !s.every((x) => x && text(x.step) && text(x.title) && text(x.detail))) {
      invalid(`flow 图解需包含 3–5 个有效的 step/title/detail：${id}`);
    }
  } else if (kind === 'compare') {
    const validSide = (side) => side && text(side.title) && Array.isArray(side.points) && side.points.length >= 2 && side.points.every(text);
    if (!validSide(chart.left) || !validSide(chart.right)) {
      invalid(`compare 图解需包含有效的 left/right 对比条目：${id}`);
    }
  } else if (kind === 'bars') {
    const b = chart.bars;
    if (!Array.isArray(b) || b.length < 2 || b.length > 6 || !b.every((x) => x && text(x.label) && typeof x.value === 'number' && Number.isFinite(x.value) && x.value >= 0 && x.value <= 100 && text(x.display))) {
      invalid(`bars 图解需包含 2–6 条有效的 label/value(0-100)/display：${id}`);
    }
  } else if (kind === 'quadrant') {
    const q = chart.quadrants;
    if (!Array.isArray(q) || q.length !== 4 || !q.every((x) => x && text(x.tag) && text(x.title) && text(x.detail))) {
      invalid(`quadrant 图解需包含 4 个有效的 tag/title/detail：${id}`);
    }
  } else if (kind === 'checklist') {
    const items = chart.items;
    if (!Array.isArray(items) || items.length < 2 || items.length > 5 || !items.every((x) => x && text(x.title) && text(x.detail))) {
      invalid(`checklist 图解需包含 2–5 条有效的 title/detail：${id}`);
    }
  }
};

const ids = new Set();
const usedCovers = new Set();
const usedInlineImages = new Set();
for (const article of edition.articles) {
  const { id, title, summary, category, published_at, updated_at, cover, cover_caption, sections, figure, sources } = article;
  if (!/^\d{8}-[a-z0-9-]+$/.test(id) || ids.has(id) || !text(title) || !text(summary)
    || !categories.has(category) || !Number.isFinite(Date.parse(published_at))) {
    invalid(`文章标识、栏目或基本信息无效：${id}`);
  }
  if (updated_at !== undefined && (!text(updated_at) || !Number.isFinite(Date.parse(updated_at))
    || Date.parse(updated_at) < Date.parse(published_at))) {
    invalid(`文章更新日期无效：${id}`);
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
  let chartCount = 0;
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
    if (section.charts !== undefined) {
      if (!Array.isArray(section.charts)) invalid(`section.charts 必须为数组：${id}`);
      for (const chart of section.charts) {
        validateChart(chart, section.paragraphs.length, id);
        chartCount += 1;
      }
    }
  }
  const visualCount = inlineCount + chartCount;
  const minVisuals = article.is_top ? 2 : 1;
  if (visualCount < minVisuals) {
    invalid(`文章文内配图或原生图解数量不足（需至少 ${minVisuals} 组）：${id} 当前 ${visualCount} 组`);
  }
  if (!figure || !text(figure.title) || !Array.isArray(figure.items) || figure.items.length !== 3
    || !figure.items.every((item) => text(item.label) && text(item.text))) {
    invalid(`文章图解不完整：${id}`);
  }
  if (article.tags !== undefined && (!Array.isArray(article.tags) || !article.tags.every(text))) {
    invalid(`文章标签格式无效：${id}`);
  }
  if (!Array.isArray(sources) || !sources.length || !sources.every(text) || !localOnly(article)
    || 'url' in article) {
    invalid(`检查文章核验来源与站外链接：${id}`);
  }
  ids.add(id);
  usedCovers.add(cover);
}

const briefIds = new Set();
for (const brief of edition.briefs ?? []) {
  const { id, title, summary, category, published_at, tags, highlight, sources } = brief ?? {};
  if (!/^\d{8}-[a-z0-9-]+$/.test(id) || ids.has(id) || briefIds.has(id)
    || !text(title) || !text(summary) || !categories.has(category)
    || !Number.isFinite(Date.parse(published_at))) {
    invalid(`简讯标识、栏目或基本信息无效：${id}`);
  }
  if (tags !== undefined && (!Array.isArray(tags) || !tags.every(text))) {
    invalid(`简讯标签格式无效：${id}`);
  }
  if (highlight !== undefined && !text(highlight)) {
    invalid(`简讯高亮看点不能为空：${id}`);
  }
  if (!Array.isArray(sources) || !sources.length || !sources.every(text) || !localOnly(brief)
    || 'url' in brief) {
    invalid(`检查简讯核验来源与站外链接：${id}`);
  }
  briefIds.add(id);
}

for (const slug of categories.values()) {
  const cover = fileURLToPath(new URL(`covers/${slug}.webp`, publicRoot));
  if (!existsSync(cover)) invalid(`缺少本地栏目插图：${slug}`);
}

console.log(`期刊归档校验通过，最新一期 ${edition.edition}，共 ${ids.size} 篇深度、${briefIds.size} 条简讯`);
