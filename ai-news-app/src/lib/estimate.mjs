// Conservative editorial estimate, separate from actual active reading time.
export function estimateMinutes(article) {
  const parts = [article.title, article.summary];
  let visuals = article.figure ? 1 : 0;
  for (const section of article.sections) {
    parts.push(section.heading, ...section.paragraphs, section.callout);
    visuals += (section.charts?.length || 0) +
      (section.images?.length || (section.image ? 1 : 0));
  }
  const count = Array.from(parts.join('').replace(/[\s*`]/gu, '')).length;
  return Math.max(1, Math.ceil(count / 250 + visuals / 4));
}

export function issueMinutes(articles) {
  return articles.reduce((total, article) => total + estimateMinutes(article), 0);
}

export const budget = { '04': 30, '22': 30 };
export function publicationHour(stamp) {
  return String(new Date(Date.parse(stamp) + 28800000).getUTCHours()).padStart(2, '0');
}
