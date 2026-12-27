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
  tags?: string[];
  cover?: string;
  cover_caption?: string;
  sections: ArticleSection[];
  figure: { title: string; items: { label: string; text: string }[] };
  sources: string[];
};

export type Brief = {
  id: string;
  title: string;
  summary: string;
  category: string;
  published_at: string;
  tags?: string[];
  highlight?: string;
  sources: string[];
};

export type Feed = {
  edition: string;
  generated_at: string;
  articles: Article[];
  briefs: Brief[];
};

export const CATEGORIES = [
  {
    name: '大模型头条',
    slug: 'frontier',
    color: '#1d4ed8',
    softBg: '#eff6ff',
    border: '#bfdbfe',
    badgeText: '#1e40af',
    description: 'OpenAI、Anthropic、Google Gemini 与全球主流大模型的新发布、SOTA 实测与架构跃迁',
  },
  {
    name: 'Agent实战',
    slug: 'agents',
    color: '#ea580c',
    softBg: '#fff7ed',
    border: '#fed7aa',
    badgeText: '#c2410c',
    description: 'Claude Code、Codex、Cursor 等 Coding Agent、多模态工作流与一线开发者实战踩坑',
  },
  {
    name: '硬核论文',
    slug: 'papers',
    color: '#0f766e',
    softBg: '#f0fdfa',
    border: '#99f6e4',
    badgeText: '#115e59',
    description: '顶级实验室突破性论文、开源权重与关键推理/训练机制硬核拆解',
  },
  {
    name: '硅谷大咖',
    slug: 'silicon',
    color: '#7c3aed',
    softBg: '#f5f3ff',
    border: '#ddd6fe',
    badgeText: '#6d28d9',
    description: 'Altman、Amodei、Hassabis、黄仁勋、马斯克等核心人物发声、人事地震与商业暗战',
  },
  {
    name: '算力风向',
    slug: 'compute',
    color: '#b45309',
    softBg: '#fffbeb',
    border: '#fde68a',
    badgeText: '#92400e',
    description: '英伟达 / TPU 芯片集群大战与直接影响大模型格局的重大安全及监管风向',
  },
] as const;

export type CategoryMeta = (typeof CATEGORIES)[number];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((item) => [item.name, item]),
);

export function getCategoryMeta(name: string): CategoryMeta {
  return CATEGORY_MAP[name] ?? CATEGORIES[0];
}

export const CATEGORY_SLUGS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(({ name, slug }) => [name, slug]),
);

export const SLUG_TO_CATEGORY: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(({ name, slug }) => [slug, name]),
);

export type LabFilter = {
  slug: string;
  label: string;
  shortLabel: string;
  pattern: RegExp;
  tagKeywords: string[];
};

export const LAB_FILTERS: readonly LabFilter[] = [
  {
    slug: 'openai',
    label: 'OpenAI / ChatGPT',
    shortLabel: 'OpenAI',
    pattern: /\b(openai|chatgpt|gpt-[0-9.]+|codex|sora|sam altman)\b|altman/i,
    tagKeywords: ['openai', 'chatgpt', 'gpt', 'codex'],
  },
  {
    slug: 'anthropic',
    label: 'Anthropic / Claude',
    shortLabel: 'Claude',
    pattern: /\b(anthropic|claude|claude code|amodei|opus|sonnet|haiku|scion)\b/i,
    tagKeywords: ['anthropic', 'claude'],
  },
  {
    slug: 'google',
    label: 'Google / Gemini',
    shortLabel: 'Gemini',
    pattern: /\b(google|deepmind|gemini|gemma|medgemma|maxtext|hassabis|kaggle|tpu)\b|谷歌/i,
    tagKeywords: ['google', 'deepmind', 'gemini'],
  },
  {
    slug: 'xai',
    label: 'xAI / Grok',
    shortLabel: 'Grok',
    pattern: /\b(xai|grok|elon musk)\b|马斯克/i,
    tagKeywords: ['xai', 'grok'],
  },
  {
    slug: 'open',
    label: '开源与国产',
    shortLabel: '开源与国产',
    pattern: /\b(deepseek|qwen|minimax|minicpm|cohere|mistral|llama|meta ai|molmoweb|hugging\s?face|xing4|happywan|sico-gui)\b|千问|开源|阿里|华为|昇腾|摩尔线程|讯飞/i,
    tagKeywords: ['开源', 'deepseek', 'qwen', 'minimax', 'cohere', 'mistral', 'meta', '国产模型'],
  },
] as const;

export const SLUG_TO_LAB: Record<string, LabFilter> = Object.fromEntries(
  LAB_FILTERS.map((item) => [item.slug, item]),
);

function articleSearchHaystack(article: Pick<Article, 'title' | 'summary' | 'sources' | 'tags'>): string {
  const tags = Array.isArray(article.tags) ? article.tags.join(' ') : '';
  return `${article.title} ${article.summary} ${article.sources.join(' ')} ${tags}`;
}

export function matchLabFilter(
  article: Pick<Article, 'title' | 'summary' | 'sources' | 'tags'>,
  labSlug: string,
): boolean {
  const filter = SLUG_TO_LAB[labSlug];
  if (!filter) return true;
  if (Array.isArray(article.tags)) {
    const lowerTags = article.tags.map((t) => t.toLowerCase());
    if (filter.tagKeywords.some((kw) => lowerTags.some((t) => t.includes(kw)))) {
      return true;
    }
  }
  return filter.pattern.test(articleSearchHaystack(article));
}

export function extractArticleLabs(
  article: Pick<Article, 'title' | 'summary' | 'sources' | 'tags'>,
): LabFilter[] {
  return LAB_FILTERS.filter((filter) => matchLabFilter(article, filter.slug));
}

const BASE_PATH = import.meta.env.MIAODA_CLIENT_BASE_PATH ?? '/';

export function dataUrl(path: string) {
  return `${BASE_PATH.replace(/\/$/, '')}${path}`;
}

export function coverUrl(article: Pick<Article, 'category' | 'cover'>) {
  if (article.cover) return dataUrl(article.cover);
  const slug = CATEGORY_SLUGS[article.category] ?? CATEGORIES[0].slug;
  return dataUrl(`/covers/${slug}.webp`);
}

export function articleUpdateTime(article: Article) {
  return article.updated_at ?? article.published_at;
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
  return archiveDate.format(new Date(articleUpdateTime(article)));
}

export function briefUpdateDate(brief: Brief) {
  return archiveDate.format(new Date(brief.published_at));
}

let cache: Promise<Feed> | null = null;

export function loadFeed(): Promise<Feed> {
  if (!cache) {
    cache = fetch(dataUrl('/data/articles.json'), { cache: 'no-cache' }).then(async (response) => {
      if (!response.ok) throw new Error(`加载失败 (${response.status})`);
      const data = await response.json() as Partial<Feed>;
      if (!data.edition || !Array.isArray(data.articles)) throw new Error('资讯期刊格式无效');
      const rawBriefs = Array.isArray(data.briefs) ? data.briefs : [];
      return {
        edition: data.edition,
        generated_at: data.generated_at ?? '',
        articles: [...data.articles].sort((a, b) =>
          Date.parse(articleUpdateTime(b)) - Date.parse(articleUpdateTime(a))),
        briefs: [...rawBriefs].sort((a, b) =>
          Date.parse(b.published_at) - Date.parse(a.published_at)),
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
