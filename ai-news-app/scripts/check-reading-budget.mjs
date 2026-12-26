import { readFileSync } from 'node:fs';
import { budget, estimateMinutes, issueMinutes, publicationHour } from '../src/lib/estimate.mjs';

const [slot, editionPath, batchPath] = process.argv.slice(2);
if (slot === '11' || slot === '18') process.exit(0);
if (!Object.hasOwn(budget, slot)) throw Error('未知档期 ' + slot);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const batch = read(batchPath);
const ids = new Set((Array.isArray(batch) ? batch : batch.articles).map(a => a.id));
const articles = read(editionPath).articles.filter(a => ids.has(a.id));
if (ids.size !== 4 || articles.length !== 4 ||
    articles.some(a => publicationHour(a.published_at) !== slot)) {
  throw Error('请核对本档四篇的 ID 与北京时间发布时间');
}
const total = issueMinutes(articles);
for (const article of articles) console.log(article.id, estimateMinutes(article), '分钟');
console.log(slot + ':00 合计约 ' + total + ' 分钟，上限 ' + budget[slot] + ' 分钟');
if (total > budget[slot]) {
  console.error('超出预计时长，请精简本档稿件，重新合并并检查。');
  process.exitCode = 1;
}
