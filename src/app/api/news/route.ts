import { NextRequest, NextResponse } from 'next/server';
import { NEWS_SOURCES } from '@/lib/news-sources';
import { fetchSource, getUrlHash, getChinaDate } from '@/lib/fetchers';
import { classifyNews } from '@/lib/classifier';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// In-memory cache
let cache: {
  data: Array<{
    id: number;
    url_hash: string;
    url: string;
    title: string;
    summary: string | null;
    source: string;
    category: string;
    sub_category: string | null;
    publish_time: string | null;
    fetch_date: string;
  }>;
  timestamp: number;
} | null = null;

const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export async function GET(request: NextRequest) {
  const force = request.nextUrl.searchParams.get('force') === 'true';
  const category = request.nextUrl.searchParams.get('category');
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '200');

  // Return cache if valid
  if (!force && cache && Date.now() - cache.timestamp < CACHE_TTL) {
    let filtered = cache.data;
    if (category) {
      filtered = filtered.filter(item => item.category === category);
    }
    // Apply limit
    filtered = filtered.slice(0, limit);
    return NextResponse.json({ success: true, data: filtered, total: filtered.length, cached: true });
  }

  try {
    const today = getChinaDate();
    const client = getSupabaseClient();

    // Fetch all sources in parallel
    const fetchPromises = NEWS_SOURCES.map(async (source) => {
      try {
        const items = await fetchSource(source);
        return items;
      } catch {
        return [];
      }
    });

    const allResults = await Promise.all(fetchPromises);
    const allItems = allResults.flat();

    console.log(`[News API] Fetched ${allItems.length} items from ${NEWS_SOURCES.length} sources`);

    // Deduplicate by URL
    const seen = new Set<string>();
    const uniqueItems = allItems.filter(item => {
      if (seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    });

    // Classify
    const classified = await classifyNews(uniqueItems);

    // Prepare for DB upsert
    const records = classified.map(item => ({
      url_hash: getUrlHash(item.url),
      url: item.url,
      title: item.title,
      summary: item.summary || null,
      source: item.source,
      category: item.category,
      sub_category: item.subCategory || null,
      publish_time: item.publishTime || null,
      fetch_date: today,
    }));

    // Upsert to database in batches
    console.log(`[News API] Preparing to upsert ${records.length} records for date ${today}`);
    if (records.length > 0) {
      const batchSize = 50;
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        const { error } = await client
          .from('news_archive')
          .upsert(batch, { onConflict: 'url_hash' });
        if (error) {
          console.error(`[News API] Upsert batch failed:`, error.message);
        }
      }
    }

    // Fetch all today's records from DB (for consistency)
    const { data: dbRecords, error: dbError } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date')
      .eq('fetch_date', today)
      .order('created_at', { ascending: false });

    if (dbError) throw new Error(`DB query failed: ${dbError.message}`);

    // Update cache
    cache = {
      data: dbRecords || [],
      timestamp: Date.now(),
    };

    let filtered = dbRecords || [];
    if (category) {
      filtered = filtered.filter(item => item.category === category);
    }
    // Apply limit
    filtered = filtered.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: filtered,
      total: filtered.length,
      fetchDate: today,
      cached: false,
    });
  } catch (err) {
    console.error('[News API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '新闻抓取失败', message: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
