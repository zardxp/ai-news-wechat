// 跨期重复正文检查：同一篇正文不允许出现在两个期刊里（补采/重跑时最容易踩）。
// 用法：node scripts/check-duplicate-editions.mjs [editionsDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] || path.join(here, '..', 'editions');

const bodyKey = (article) => {
  const raw = article.sections ?? article.paragraphs ?? article.body ?? '';
  return JSON.stringify(raw).replace(/\s+/g, '');
};

const seen = new Map(); // bodyHash -> {edition, title}
const seenBriefs = new Map(); // briefKey -> {edition, title}
const problems = [];

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const edition = data.edition || path.basename(file, '.json');
  for (const article of data.articles || []) {
    const key = bodyKey(article);
    if (key.length < 200) continue; // 空正文交给 check-edition 处理
    const prev = seen.get(key);
    if (prev) {
      problems.push(`《${article.title}》(${edition}) 与《${prev.title}》(${prev.edition}) 正文完全相同`);
    } else {
      seen.set(key, { edition, title: article.title });
    }
  }
  for (const brief of data.briefs || []) {
    const key = String(brief.summary ?? '').replace(/\s+/g, '');
    if (key.length < 50) continue;
    const prev = seenBriefs.get(key);
    if (prev) {
      problems.push(`简讯《${brief.title}》(${edition}) 与《${prev.title}》(${prev.edition}) 摘要完全相同`);
    } else {
      seenBriefs.set(key, { edition, title: brief.title });
    }
  }
}

if (problems.length) {
  console.error('跨期重复正文检查未通过：');
  for (const line of problems) console.error('  - ' + line);
  process.exit(1);
}
console.log(`跨期重复正文检查通过：${seen.size} 篇深度、${seenBriefs.size} 条简讯无重复`);
