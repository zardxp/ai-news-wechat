import { existsSync, readdirSync, readFileSync } from 'node:fs';

const directory = new URL('../editions/', import.meta.url);
const oldFeed = new URL('../public/data/articles.json', import.meta.url);

export function loadEditions() {
  if (existsSync(oldFeed)) {
    throw new Error('请将新稿放入 editions/YYYY-MM-DD.json，构建会合并归档并生成 articles.json。');
  }

  const entries = readdirSync(directory).filter((name) => name.endsWith('.json')).sort().reverse();
  if (!entries.length) throw new Error('缺少期刊归档');

  const issues = entries.map((name) => {
    const issue = JSON.parse(readFileSync(new URL(name, directory), 'utf8'));
    if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(name) || name !== `${issue.edition}.json`
      || !Number.isFinite(Date.parse(issue.edition)) || !Number.isFinite(Date.parse(issue.generated_at))
      || !Array.isArray(issue.articles) || !issue.articles.length) {
      throw new Error(`归档需要有效的期刊日期、生成时间和正文：${name}`);
    }
    const prefix = issue.edition.replaceAll('-', '') + '-';
    if (issue.articles.some((article) => typeof article.id !== 'string' || !article.id.startsWith(prefix))) {
      throw new Error(`文章 ID 的日期与所属期刊不一致：${name}`);
    }
    if (issue.briefs !== undefined) {
      if (!Array.isArray(issue.briefs)) {
        throw new Error(`归档 briefs 字段必须为数组：${name}`);
      }
      if (issue.briefs.some((brief) => !brief || typeof brief.id !== 'string' || !brief.id.startsWith(prefix))) {
        throw new Error(`简讯 ID 的日期与所属期刊不一致：${name}`);
      }
    }
    return issue;
  });

  return {
    edition: issues[0].edition,
    generated_at: issues[0].generated_at,
    articles: issues.flatMap((issue) => issue.articles),
    briefs: issues.flatMap((issue) => issue.briefs ?? []),
  };
}
