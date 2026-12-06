export type SectionImage = {
  src: string;
  caption: string;
  alt?: string;
  /** 可选：插入在该章节第几段（0 为首段）之后；缺省则排在章节末尾 */
  after_paragraph?: number;
};

export type ChartKind = 'kpi' | 'flow' | 'compare' | 'bars' | 'quadrant' | 'checklist';

export type SectionChart = {
  kind: ChartKind;
  title: string;
  subtitle?: string;
  caption: string;
  /** 可选：插入在该章节第几段（0 为首段）之后；缺省则排在章节末尾 */
  after_paragraph?: number;
  metrics?: { value: string; label: string; note?: string }[];
  steps?: { step: string; title: string; detail: string }[];
  left?: { title: string; badge?: string; points: string[] };
  right?: { title: string; badge?: string; points: string[] };
  bars?: { label: string; value: number; display: string; note?: string }[];
  quadrants?: { tag: string; title: string; detail: string }[];
  items?: { title: string; detail: string; tag?: string }[];
};

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
  callout?: string;
  image?: SectionImage;
  images?: SectionImage[];
  charts?: SectionChart[];
};

export function sectionImages(section: ArticleSection): SectionImage[] {
  if (Array.isArray(section.images) && section.images.length > 0) return section.images;
  return section.image ? [section.image] : [];
}

export function sectionCharts(section: ArticleSection): SectionChart[] {
  return Array.isArray(section.charts) ? section.charts : [];
}

export type Article = {
  id: string;
  title: string;
  summary: string;
  category: string;
  published_at: string;
  updated_at?: string;
  is_top: boolean;
  cover?: string;
  cover_caption?: string;
  sections: ArticleSection[];
  figure: { title: string; items: { label: string; text: string }[] };
  sources: string[];
};

export type Feed = {
  edition: string;
  generated_at: string;
  articles: Article[];
};

export const CATEGORIES = [
  { name: '模型前线', slug: 'models', description: '新模型、能力变化与可用边界' },
  { name: '工具实战', slug: 'tools', description: '个人和团队用得上的 AI 工作流' },
  { name: '研究与开源', slug: 'research', description: '拆解论文、评测、开源项目与证据' },
  { name: '算力与商业', slug: 'infrastructure', description: '芯片、基础设施、交易与投入产出' },
  { name: '政策与治理', slug: 'governance', description: '政策规则、治理实践与社会影响' },
] as const;

export const CATEGORY_SLUGS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(({ name, slug }) => [name, slug]),
);

export const SLUG_TO_CATEGORY: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(({ name, slug }) => [slug, name]),
);

const BASE_PATH = import.meta.env.MIAODA_CLIENT_BASE_PATH ?? '/';

export function dataUrl(path: string) {
  return `${BASE_PATH.replace(/\/$/, '')}${path}`;
}

export function coverUrl(article: Pick<Article, 'category' | 'cover'>) {
  if (article.cover) return dataUrl(article.cover);
  return dataUrl(`/covers/${CATEGORY_SLUGS[article.category]}.webp`);
}

export function readingMinutes(article: Article) {
  const count = article.sections.reduce((total, { paragraphs }) => total + paragraphs.join('').length, 0);
  return Math.max(1, Math.ceil(count / 360));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric',
  }).format(new Date(date));
}

const archiveDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function articleUpdateDate(article: Article) {
  return archiveDate.format(new Date(article.updated_at ?? article.published_at));
}

let cache: Promise<Feed> | null = null;

export function loadFeed(): Promise<Feed> {
  if (!cache) {
    cache = fetch(dataUrl('/data/articles.json'), { cache: 'no-cache' }).then(async (response) => {
      if (!response.ok) throw new Error(`加载失败 (${response.status})`);
      const data = await response.json() as Feed;
      if (!data.edition || !Array.isArray(data.articles)) throw new Error('资讯期刊格式无效');
      return {
        ...data,
        articles: [...data.articles].sort((a, b) =>
          Date.parse(b.updated_at ?? b.published_at) - Date.parse(a.updated_at ?? a.published_at)),
      };
    }).catch((error) => {
      cache = null;
      throw error;
    });
  }
  return cache;
}

export function highlight(text: string, query: string) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (!query || i < 0) return text;
  return { before: text.slice(0, i), hit: text.slice(i, i + query.length), after: text.slice(i + query.length) };
}
