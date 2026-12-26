#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let merge = false;
let baseIdsPath = null;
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
  } else if (arg.startsWith('--')) {
    console.error(`未知选项: ${arg}`);
    process.exit(1);
  } else {
    positional.push(arg);
  }
}

const [editionDate, ...batchPaths] = positional;
if (!editionDate || !/^\d{4}-\d{2}-\d{2}$/.test(editionDate) || batchPaths.length === 0) {
  console.error('用法: node scripts/assemble-edition.mjs [--merge] [--base-ids <pre-ids.json>] <YYYY-MM-DD> <batch1.json> [batch2.json ...]');
  process.exit(1);
}

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = resolve(rootDir, 'editions', `${editionDate}.json`);
const prefix = `${editionDate.replaceAll('-', '')}-`;
const existingArticles = [];
const newArticles = [];
const seenIds = new Set();

if (merge && existsSync(outFile)) {
  const existingData = JSON.parse(readFileSync(outFile, 'utf8'));
  let baseList = Array.isArray(existingData.articles) ? existingData.articles : [];
  if (baseIdsPath) {
    const allowedIds = new Set(JSON.parse(readFileSync(resolve(baseIdsPath), 'utf8')));
    baseList = baseList.filter((article) => allowedIds.has(article.id));
  }
  for (const article of baseList) {
    if (!article?.id) continue;
    if (seenIds.has(article.id)) continue;
    seenIds.add(article.id);
    existingArticles.push(article);
  }
}

for (const batchPath of batchPaths) {
  const raw = JSON.parse(readFileSync(resolve(batchPath), 'utf8'));
  const list = Array.isArray(raw) ? raw : raw.articles;
  if (!Array.isArray(list)) {
    throw new Error(`批次文件不是数组或缺少 articles: ${batchPath}`);
  }
  for (const article of list) {
    if (!article?.id || !String(article.id).startsWith(prefix)) {
      throw new Error(`文章 ID 必须以 ${prefix} 开头: ${article?.id}`);
    }
    if (seenIds.has(article.id)) {
      throw new Error(`重复的文章 ID: ${article.id}`);
    }
    seenIds.add(article.id);
    newArticles.push(article);
  }
}

const articles = [...existingArticles, ...newArticles];
articles.sort((a, b) => {
  const diff = Date.parse(b.published_at) - Date.parse(a.published_at);
  if (Number.isFinite(diff) && diff !== 0) return diff;
  if (Boolean(a.is_top) !== Boolean(b.is_top)) return a.is_top ? -1 : 1;
  return 0;
});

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

const payload = { edition: editionDate, generated_at: generatedAt, articles };
writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

const catCounts = {};
let topCount = 0;
for (const a of articles) {
  catCounts[a.category] = (catCounts[a.category] ?? 0) + 1;
  if (a.is_top) topCount += 1;
}
if (merge) {
  console.log(`已合并写入 ${outFile}（原有 ${existingArticles.length} 篇 + 新增 ${newArticles.length} 篇 = 共 ${articles.length} 篇）`);
} else {
  console.log(`已写入 ${outFile}（共 ${articles.length} 篇）`);
}
const reportList = merge ? newArticles : articles;
for (const a of reportList) {
  const chars = a.sections.reduce((acc, s) => acc + s.paragraphs.join('').length, 0);
  const charts = a.sections.reduce((acc, s) => acc + (Array.isArray(s.charts) ? s.charts.length : 0), 0);
  console.log(`  - [${a.is_top ? 'TOP' : 'STD'}] ${a.id} (${a.category}) · ${chars}字 · ${charts}组图解`);
}
console.log(`栏目分布: ${JSON.stringify(catCounts)} | 置顶: ${topCount}`);
