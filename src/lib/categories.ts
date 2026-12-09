export interface CategoryDef {
  name: string;
  slug: string;
  icon: string;
}

export const CATEGORIES: CategoryDef[] = [
  { name: '国家政策', slug: 'national-policy', icon: 'Landmark' },
  { name: '地方政策', slug: 'local-policy', icon: 'MapPin' },
  { name: '时政要闻', slug: 'political-news', icon: 'Megaphone' },
  { name: '国际时事', slug: 'international', icon: 'Globe' },
  { name: '经济金融', slug: 'economy', icon: 'TrendingUp' },
  { name: '科技前沿', slug: 'tech-frontier', icon: 'Cpu' },
  { name: '人工智能', slug: 'ai', icon: 'Brain' },
  { name: '企业动态', slug: 'business', icon: 'Building2' },
  { name: '新技术新发现', slug: 'new-tech', icon: 'Lightbulb' },
  { name: '文化教育', slug: 'culture-education', icon: 'GraduationCap' },
  { name: '社会民生', slug: 'society', icon: 'Users' },
  { name: '健康环境', slug: 'health-environment', icon: 'HeartPulse' },
  { name: '博览会/展会', slug: 'exhibition', icon: 'CalendarDays' },
];

export const CATEGORY_NAME_TO_SLUG: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(c => [c.name, c.slug])
);

export const CATEGORY_SLUG_TO_NAME: Record<string, string> = Object.fromEntries(
  CATEGORIES.map(c => [c.slug, c.name])
);
