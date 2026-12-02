export type Article = {
  id: string;
  title: string;
  summary: string;
  category: string;
  source: string;
  url: string;
  published_at: string;
  cover: string;
  is_top: boolean;
  views: number;
};

export type Feed = {
  generated_at: string;
  categories: string[];
  articles: Article[];
  sources: { name: string; url: string }[];
};

const BASE_PATH = (import.meta.env as Record<string, string | undefined>).MIAODA_CLIENT_BASE_PATH ?? '/';

export function dataUrl(path: string) {
  return `${BASE_PATH.replace(/\/$/, '')}${path}`;
}

let cache: Promise<Feed> | null = null;

export function loadFeed(): Promise<Feed> {
  if (!cache) {
    cache = fetch(dataUrl('/data/articles.json'), { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`加载失败 (${r.status})`);
      return r.json() as Promise<Feed>;
    });
    cache.catch(() => {
      cache = null;
    });
  }
  return cache;
}

export const CATEGORY_SLUGS: Record<string, string> = {
  '大模型·产品动态': 'models',
  'AI工具教程与测评': 'tools',
  '开源项目与论文': 'opensource',
  '行业融资与政策': 'policy',
};

export const SLUG_TO_CATEGORY = Object.fromEntries(
  Object.entries(CATEGORY_SLUGS).map(([k, v]) => [v, k]),
);

export function relTime(iso: string): string {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '';
  const diff = Date.now() - t;
  const m = 60_000, h = 3_600_000, d = 86_400_000;
  if (diff < m) return '刚刚';
  if (diff < h) return `${Math.floor(diff / m)} 分钟前`;
  if (diff < d) return `${Math.floor(diff / h)} 小时前`;
  if (diff < 7 * d) return `${Math.floor(diff / d)} 天前`;
  const dt = new Date(iso);
  return `${dt.getMonth() + 1}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function isToday(iso: string): boolean {
  const a = new Date(iso), b = new Date();
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function categoryOf(a: Article) {
  return a.category || '大模型·产品动态';
}

export function highlight(text: string, q: string) {
  const query = q.trim();
  if (!query) return text;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return text;
  return { before: text.slice(0, i), hit: text.slice(i, i + query.length), after: text.slice(i + query.length) };
}
