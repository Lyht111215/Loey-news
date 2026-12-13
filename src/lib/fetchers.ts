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
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('//')) return 'https:' + url;
  if (url.startsWith('/')) {
    try {
      const base = new URL(baseUrl);
      return base.origin + url;
    } catch {
      return url;
    }
  }
  return url;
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

async function fetchWithTimeout(url: string, timeout = 15000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LoeyNewsBot/1.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml, application/json, text/html, */*',
      },
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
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
  const items: RawNewsItem[] = [];

  // Generic HTML list parsing strategy
  const selectors = [
    // CCTV specific selectors
    'div.right_text h3 a[href*="cctv.com"]',
    'div.text p a[href*="cctv.com"]',
    'div.text h2 a[href*="cctv.com"]',
    'div.con_box a[href*="cctv.com"]',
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
  ];

  const seen = new Set<string>();

  for (const sel of selectors) {
    $(sel).each((_, el) => {
      const $el = $(el);
      const title = $el.text().trim();
      let href = $el.attr('href') || '';
      href = normalizeUrl(href, source.url);

      if (!href || !title || title.length < 4 || seen.has(href)) return;
      if (!href.startsWith('http')) return;

      seen.add(href);

      // Try to find date in sibling or parent
      const parent = $el.closest('li');
      const dateText = parent.find('span, em, td').last().text().trim();
      let publishTime = '';
      const dateMatch = dateText.match(/(\d{4}[-/]\d{1,2}[-/]\d{1,2})/);
      if (dateMatch) {
        publishTime = dateMatch[1].replace(/\//g, '-');
      }

      // Try to extract date from URL if no date found in page
      if (!publishTime) {
        const urlDateMatch = href.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
        if (urlDateMatch) {
          publishTime = `${urlDateMatch[1]}-${urlDateMatch[2]}-${urlDateMatch[3]}`;
        }
      }

      items.push({
        title,
        url: href,
        source: source.name,
        publishTime: publishTime || undefined,
        defaultCategory: source.defaultCategory,
      });
    });

    if (items.length > 0) break;
  }

  return items.slice(0, 50);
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
