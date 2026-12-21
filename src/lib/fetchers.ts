import { XMLParser } from 'fast-xml-parser';
import * as cheerio from 'cheerio';
import type { RawNewsItem, SourceDef } from './news-sources';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

function getChinaDate(): string {
  const now = new Date();
  const chinaTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return chinaTime.toISOString().slice(0, 10);
}

function normalizeUrl(url: string, baseUrl: string): string {
  if (!url) return '';
  // Trim leading/trailing whitespace
  url = url.trim();
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('//')) return 'https:' + url;
  // Handle relative paths (/, ./ and ../) against the base URL
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

/**
 * 从 URL 中提取发布日期，支持多种政府网站格式：
 * - /2026/12/21/xxx.html
 * - /202612/t20261218_1410714.html (部委常见)
 * - /art/2026/12/21/art_xxx.html
 */
function extractDateFromUrl(href: string): string {
  const m1 = href.match(/\/(\d{4})\/(\d{1,2})\/(\d{1,2})\//);
  if (m1) return `${m1[1]}-${m1[2].padStart(2, '0')}-${m1[3].padStart(2, '0')}`;
  const m2 = href.match(/t(\d{4})(\d{2})(\d{2})/);
  if (m2) return `${m2[1]}-${m2[2]}-${m2[3]}`;
  return '';
}

/** 从文本中提取日期（YYYY-MM-DD / YYYY年MM月DD日 / YYYY.MM.DD） */
function extractDateFromText(text: string): string {
  const m = text.match(/(\d{4})[-/年.](\d{1,2})[-/月.](\d{1,2})日?/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  return '';
}

function parseRssDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const chinaTime = new Date(d.getTime() + 8 * 60 * 60 * 1000);
    return chinaTime.toISOString().slice(0, 16).replace('T', ' ');
  } catch {
    return '';
  }
}

// gov.cn / gov 域在境外部署时通常不可达，缩短超时提前失败，避免拖长整体耗时
function timeoutForUrl(url: string, fallback: number): number {
  try {
    const host = new URL(url).hostname;
    if (/\.gov\.cn$|\.gov\.cn|gov\.cn/i.test(host)) return Math.min(fallback, 6000);
  } catch {
    // ignore
  }
  return fallback;
}

async function fetchWithTimeout(url: string, timeout = 10000): Promise<Response> {
  const effectiveTimeout = timeoutForUrl(url, timeout);
  // Smart retry: only retry fast-failures (transient network errors, <3s) once.
  // Do NOT retry timeouts: slow/blocked hosts (e.g. gov.cn from overseas) would
  // otherwise stall the whole pipeline beyond the platform function timeout.
  let lastErr: unknown = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), effectiveTimeout);
    const start = Date.now();

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; LoeyNewsBot/1.0)',
          'Accept': 'application/rss+xml, application/xml, text/xml, application/json, text/html, */*',
        },
      });

      // Retry once on server errors
      if (res.status >= 500 && attempt === 0) {
        await new Promise(r => setTimeout(r, 800));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      const elapsed = Date.now() - start;
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      // Retry once only when the failure was fast (transient glitch), not a genuine timeout
      if (attempt === 0 && !isTimeout && elapsed < 3000) {
        await new Promise(r => setTimeout(r, 800));
        continue;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(`fetch failed: ${url}`);
}

async function fetchRSS(source: SourceDef): Promise<RawNewsItem[]> {
  const res = await fetchWithTimeout(source.url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  const parsed = xmlParser.parse(text);

  const items: RawNewsItem[] = [];
  const channel = parsed?.rss?.channel || parsed?.feed || parsed?.channel;
  if (!channel) return items;

  const entryList = channel.item || channel.entry || [];
  const entries = Array.isArray(entryList) ? entryList : [entryList];

  for (const entry of entries) {
    const title = entry.title?.['#text'] || entry.title || '';
    const link = entry.link?.['@_href'] || entry.link || entry.guid?.['#text'] || '';
    const url = normalizeUrl(typeof link === 'string' ? link : '', source.url);
    if (!url || !title) continue;

    const desc = entry.description || entry.summary || entry['content:encoded'] || '';
    const summary = typeof desc === 'string'
      ? desc.replace(/<[^>]*>/g, '').slice(0, 200).trim()
      : '';
    const pubDate = entry.pubDate || entry.published || entry.updated || entry['dc:date'] || '';

    items.push({
      title: String(title).trim(),
      url,
      summary: summary || undefined,
      source: source.name,
      publishTime: pubDate ? parseRssDate(String(pubDate)) : undefined,
      defaultCategory: source.defaultCategory,
    });
  }

  return items;
}

async function fetchJSON(source: SourceDef): Promise<RawNewsItem[]> {
  const res = await fetchWithTimeout(source.url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();

  const items: RawNewsItem[] = [];
  const list = Array.isArray(data) ? data : (data.list || data.data || data.result || []);

  for (const item of list) {
    const title = item.title || '';
    const url = normalizeUrl(item.url || item.link || '', source.url);
    if (!url || !title) continue;

    items.push({
      title: String(title).trim(),
      url,
      summary: item.summary || item.description || item.abstract || undefined,
      source: source.name,
      publishTime: item.pub_time || item.publish_time || item.date || item.time || undefined,
      defaultCategory: source.defaultCategory,
    });
  }

  return items;
}

async function fetchHTML(source: SourceDef): Promise<RawNewsItem[]> {
  const res = await fetchWithTimeout(source.url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const $ = cheerio.load(html);

  // Generic HTML list parsing strategy (collect from ALL matching containers)
  const selectors = [
    // CCTV specific selectors
    'div.right_text h3 a[href*="cctv.com"]',
    'div.text p a[href*="cctv.com"]',
    'div.text h2 a[href*="cctv.com"]',
    'div.con_box a[href*="cctv.com"]',
    'div.news_list a[href*="cctv.com"]',
    // Generic selectors
    'ul.list li a',
    'div.list a',
    'ul.news-list li a',
    'div.article-list a',
    'div.con_list a',
    'div.xxgk_list li a',
    'ul li a[href]',
    'div.right_list li a',
    'div.zcwj_list li a',
    'table.table a',
    // Government & ministry sites
    'div.download_list li a',
    'ul.wzlist li a',
    'ul.liebiao li a',
    'ul.newsList li a',
    'div.news_list li a',
    'div.right-list li a',
    'div.common_list li a',
    'div.focus_list li a',
    'div.zwgk_con li a',
    'div.newsList li a',
    'ul.con_list li a',
    'div.wrapper-content li a',
    'div.list_con li a',
  ];

  const seen = new Set<string>();
  const items: RawNewsItem[] = [];
  const maxItems = 80;

  // Patterns to exclude non-news links (nav menus, footer, utilities)
  const SKIP_URL = /(javascript:|#|about|contact|login|register|sitemap|copy|privacy|zh_CN|english|rss|print|favorites|feedback|help)/i;
  const SKIP_TITLE = /(首页|联系我们|关于我们|网站地图|加入收藏|设为首页|版权声明|隐私政策|网站帮助|人才招聘|网站简介|联系方式|English|简体|繁体|无障碍|登录|注册|微博|微信|客户端)/;

  for (const sel of selectors) {
    if (items.length >= maxItems) break;
    $(sel).each((_, el) => {
      if (items.length >= maxItems) return;
      const $el = $(el);
      const title = $el.text().trim();
      let href = ($el.attr('href') || '').trim();
      href = normalizeUrl(href, source.url);

      if (!href || !title || title.length < 6 || seen.has(href)) return;
      if (!href.startsWith('http')) return;
      if (SKIP_URL.test(href)) return;
      if (SKIP_TITLE.test(title)) return;

      seen.add(href);

      // Try to find date in sibling or parent
      const parent = $el.closest('li, td, div');
      let publishTime = extractDateFromText(parent.text()) || extractDateFromUrl(href);

      items.push({
        title,
        url: href,
        source: source.name,
        publishTime: publishTime || undefined,
        defaultCategory: source.defaultCategory,
      });
    });
  }

  return items.slice(0, maxItems);
}

export async function fetchSource(source: SourceDef): Promise<RawNewsItem[]> {
  try {
    let items: RawNewsItem[];
    switch (source.type) {
      case 'rss':
        items = await fetchRSS(source);
        break;
      case 'json':
        items = await fetchJSON(source);
        break;
      case 'html':
        items = await fetchHTML(source);
        break;
      default:
        items = [];
    }
    console.log(`[Fetcher] ${source.name}: ${items.length} items`);
    return items;
  } catch (err) {
    console.error(`[Fetcher] ${source.name} failed:`, err instanceof Error ? err.message : err);
    throw err;
  }
}

export function getUrlHash(url: string): string {
  let hash = 0;
  const str = url.trim().replace(/\/$/, '').replace(/^https?:\/\//, '');
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(8, '0') + '_' + Buffer.from(url).toString('base64url').slice(0, 20);
}

export { getChinaDate };
