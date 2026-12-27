#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let merge = false;
let baseIdsPath = null;
let saveBatchPath = null;
const positional = [];
for (let i = 2; i < process.argv.length; i += 1) {
  const arg = process.argv[i];
  if (arg === '--merge') {
    merge = true;
  } else if (arg === '--base-ids') {
    if (i + 1 >= process.argv.length) {
      console.error('缺少 --base-ids 参数路径');
      process.exit(1);
    }
    baseIdsPath = process.argv[i + 1];
    i += 1;
  } else if (arg.startsWith('--base-ids=')) {
    baseIdsPath = arg.slice('--base-ids='.length);
  } else if (arg === '--save-batch') {
    if (i + 1 >= process.argv.length) {
      console.error('缺少 --save-batch 参数路径');
      process.exit(1);
    }
    saveBatchPath = process.argv[i + 1];
    i += 1;
  } else if (arg.startsWith('--save-batch=')) {
    saveBatchPath = arg.slice('--save-batch='.length);
  } else if (arg.startsWith('--')) {
    console.error(`未知选项: ${arg}`);
    process.exit(1);
  } else {
    positional.push(arg);
  }
}

const [editionDate, ...batchPaths] = positional;
if (!editionDate || !/^\d{4}-\d{2}-\d{2}$/.test(editionDate) || batchPaths.length === 0) {
  console.error('用法: node scripts/assemble-edition.mjs [--merge] [--base-ids <pre-ids.json>] [--save-batch <slot-batch.json>] <YYYY-MM-DD> <batch1.json> [batch2.json ...]');
  process.exit(1);
}

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = resolve(rootDir, 'editions', `${editionDate}.json`);
const prefix = `${editionDate.replaceAll('-', '')}-`;
const existingArticles = [];
const existingBriefs = [];
const newArticles = [];
const newBriefs = [];
const seenIds = new Set();

if (merge && existsSync(outFile)) {
  const existingData = JSON.parse(readFileSync(outFile, 'utf8'));
  let baseArticles = Array.isArray(existingData.articles) ? existingData.articles : [];
  let baseBriefs = Array.isArray(existingData.briefs) ? existingData.briefs : [];
  if (baseIdsPath) {
    const rawBase = JSON.parse(readFileSync(resolve(baseIdsPath), 'utf8'));
    if (Array.isArray(rawBase)) {
      const allowedArticleIds = new Set(rawBase);
      baseArticles = baseArticles.filter((article) => allowedArticleIds.has(article.id));
    } else if (rawBase && typeof rawBase === 'object') {
      const allowedArticleIds = new Set(Array.isArray(rawBase.articleIds) ? rawBase.articleIds : []);
      const allowedBriefIds = new Set(Array.isArray(rawBase.briefIds) ? rawBase.briefIds : []);
      baseArticles = baseArticles.filter((article) => allowedArticleIds.has(article.id));
      baseBriefs = baseBriefs.filter((brief) => allowedBriefIds.has(brief.id));
    } else {
      throw new Error(`无法识别的 --base-ids 快照格式: ${baseIdsPath}`);
    }
  }
  for (const article of baseArticles) {
    if (!article?.id) continue;
    if (seenIds.has(article.id)) continue;
    seenIds.add(article.id);
    existingArticles.push(article);
  }
  for (const brief of baseBriefs) {
    if (!brief?.id) continue;
    if (seenIds.has(brief.id)) continue;
    seenIds.add(brief.id);
    existingBriefs.push(brief);
  }
}

for (const batchPath of batchPaths) {
  const raw = JSON.parse(readFileSync(resolve(batchPath), 'utf8'));
  let articleList = [];
  let briefList = [];
  if (Array.isArray(raw)) {
    articleList = raw;
  } else if (raw && typeof raw === 'object') {
    const hasArticles = Object.prototype.hasOwnProperty.call(raw, 'articles');
    const hasBriefs = Object.prototype.hasOwnProperty.call(raw, 'briefs');
    if (!hasArticles && !hasBriefs) {
      throw new Error(`批次文件缺少 articles 或 briefs: ${batchPath}`);
    }
    if (hasArticles) {
      if (!Array.isArray(raw.articles)) {
        throw new Error(`批次文件 articles 不是数组: ${batchPath}`);
      }
      articleList = raw.articles;
    }
    if (hasBriefs) {
      if (!Array.isArray(raw.briefs)) {
        throw new Error(`批次文件 briefs 不是数组: ${batchPath}`);
      }
      briefList = raw.briefs;
    }
  } else {
    throw new Error(`批次文件格式无效: ${batchPath}`);
  }

  for (const article of articleList) {
    if (!article?.id || !String(article.id).startsWith(prefix)) {
      throw new Error(`文章 ID 必须以 ${prefix} 开头: ${article?.id}`);
    }
    if (seenIds.has(article.id)) {
      throw new Error(`重复的条目 ID: ${article.id}`);
    }
    seenIds.add(article.id);
    newArticles.push(article);
  }

  for (const brief of briefList) {
    if (!brief?.id || !String(brief.id).startsWith(prefix)) {
      throw new Error(`简讯 ID 必须以 ${prefix} 开头: ${brief?.id}`);
    }
    if (seenIds.has(brief.id)) {
      throw new Error(`重复的条目 ID: ${brief.id}`);
    }
    seenIds.add(brief.id);
    newBriefs.push(brief);
  }
}

const byPublishedDesc = (a, b) => {
  const diff = Date.parse(b.published_at) - Date.parse(a.published_at);
  if (Number.isFinite(diff) && diff !== 0) return diff;
  if (Boolean(a.is_top) !== Boolean(b.is_top)) return a.is_top ? -1 : 1;
  return 0;
};

const articles = [...existingArticles, ...newArticles].sort(byPublishedDesc);
const briefs = [...existingBriefs, ...newBriefs].sort(byPublishedDesc);

const timeParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
}).formatToParts(new Date());
const hhRaw = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
const hh = hhRaw === '24' ? '00' : hhRaw;
const mm = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
const generatedAt = `${editionDate}T${hh}:${mm}:00+08:00`;

const payload = { edition: editionDate, generated_at: generatedAt, articles, briefs };
writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

if (saveBatchPath) {
  const absBatchPath = resolve(saveBatchPath);
  mkdirSync(dirname(absBatchPath), { recursive: true });
  const batchArticlesSorted = [...newArticles].sort(byPublishedDesc);
  const batchBriefsSorted = [...newBriefs].sort(byPublishedDesc);
  writeFileSync(
    absBatchPath,
    `${JSON.stringify({ articles: batchArticlesSorted, briefs: batchBriefsSorted }, null, 2)}\n`,
    'utf8',
  );
  console.log(`已保存本档批次到 ${absBatchPath}（深度 ${batchArticlesSorted.length} 篇 + 简讯 ${batchBriefsSorted.length} 条）`);
}

const catCounts = {};
let topCount = 0;
for (const a of articles) {
  catCounts[a.category] = (catCounts[a.category] ?? 0) + 1;
  if (a.is_top) topCount += 1;
}
if (merge) {
  console.log(
    `已合并写入 ${outFile}（深度：原有 ${existingArticles.length} + 新增 ${newArticles.length} = ${articles.length} 篇；简讯：原有 ${existingBriefs.length} + 新增 ${newBriefs.length} = ${briefs.length} 条）`,
  );
} else {
  console.log(`已写入 ${outFile}（深度 ${articles.length} 篇，简讯 ${briefs.length} 条）`);
}
const reportArticles = merge ? newArticles : articles;
for (const a of reportArticles) {
  const chars = a.sections.reduce((acc, s) => acc + s.paragraphs.join('').length, 0);
  const charts = a.sections.reduce((acc, s) => acc + (Array.isArray(s.charts) ? s.charts.length : 0), 0);
  console.log(`  - [深度/${a.is_top ? 'TOP' : 'STD'}] ${a.id} (${a.category}) · ${chars}字 · ${charts}组图解`);
}
const reportBriefs = merge ? newBriefs : briefs;
for (const b of reportBriefs) {
  console.log(`  - [简讯] ${b.id} (${b.category}) · ${b.title}`);
}
console.log(`栏目分布(深度): ${JSON.stringify(catCounts)} | 置顶: ${topCount} | 简讯总计: ${briefs.length}`);
