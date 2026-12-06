#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , editionDate, ...batchPaths] = process.argv;
if (!editionDate || !/^\d{4}-\d{2}-\d{2}$/.test(editionDate) || batchPaths.length === 0) {
  console.error('用法: node scripts/assemble-edition.mjs <YYYY-MM-DD> <batch1.json> [batch2.json ...]');
  process.exit(1);
}

const prefix = `${editionDate.replaceAll('-', '')}-`;
const articles = [];
const seenIds = new Set();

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
    articles.push(article);
  }
}

articles.sort((a, b) => {
  if (Boolean(a.is_top) !== Boolean(b.is_top)) return a.is_top ? -1 : 1;
  return Date.parse(b.published_at) - Date.parse(a.published_at);
});

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const generatedAt = `${editionDate}T${pad(now.getHours())}:${pad(now.getMinutes())}:00+08:00`;

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = resolve(rootDir, 'editions', `${editionDate}.json`);
const payload = { edition: editionDate, generated_at: generatedAt, articles };
writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

const catCounts = {};
let topCount = 0;
console.log(`已写入 ${outFile}（共 ${articles.length} 篇）`);
for (const a of articles) {
  catCounts[a.category] = (catCounts[a.category] ?? 0) + 1;
  if (a.is_top) topCount += 1;
  const chars = a.sections.reduce((acc, s) => acc + s.paragraphs.join('').length, 0);
  const charts = a.sections.reduce((acc, s) => acc + (Array.isArray(s.charts) ? s.charts.length : 0), 0);
  console.log(`  - [${a.is_top ? 'TOP' : 'STD'}] ${a.id} (${a.category}) · ${chars}字 · ${charts}组图解`);
}
console.log(`栏目分布: ${JSON.stringify(catCounts)} | 置顶: ${topCount}`);
