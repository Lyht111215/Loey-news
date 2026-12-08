import { NextRequest, NextResponse } from 'next/server';
import { NEWS_SOURCES, GOV_DEPARTMENT_SOURCES } from '@/lib/news-sources';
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
    fetch_time: string | null;
  }>;
  timestamp: number;
} | null = null;

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes for real-time freshness
const REALTIME_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

// Get current time in China timezone (UTC+8)
function getChinaNow(): Date {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 8 * 3600000);
}

// Format datetime as "YYYY-MM-DD HH:mm:ss"
function formatChinaDateTime(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

// Check if a publish time is within the 30-minute realtime window
function isWithinRealtimeWindow(publishTime: string | undefined): boolean {
  if (!publishTime) return false; // No publish time = can't verify realtime, exclude
  
  try {
    const now = getChinaNow();
    const pub = new Date(publishTime.replace(' ', 'T'));
    
    // If the parsed date is invalid, exclude
    if (isNaN(pub.getTime())) return false;
    
    // Check if within 30 minutes
    const diff = now.getTime() - pub.getTime();
    return diff >= 0 && diff <= REALTIME_WINDOW_MS;
  } catch {
    return false;
  }
}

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
    filtered = filtered.slice(0, limit);
    return NextResponse.json({ 
      success: true, 
      data: filtered, 
      total: filtered.length, 
      cached: true,
      fetchDate: getChinaDate(),
      fetchTime: formatChinaDateTime(getChinaNow()),
    });
  }

  try {
    const today = getChinaDate();
    const fetchTimeStr = formatChinaDateTime(getChinaNow());
    const client = getSupabaseClient();

    // Fetch all sources in parallel (including government department sources)
    const allSources = [...NEWS_SOURCES, ...GOV_DEPARTMENT_SOURCES];
    const fetchPromises = allSources.map(async (source) => {
      try {
        const items = await fetchSource(source);
        return items;
      } catch {
        return [];
      }
    });

    const allResults = await Promise.all(fetchPromises);
    const allItems = allResults.flat();

    console.log(`[News API] Fetched ${allItems.length} items from ${allSources.length} sources`);

    // Filter: only keep items published within the last 30 minutes (realtime requirement)
    const realtimeItems = allItems.filter(item => isWithinRealtimeWindow(item.publishTime));
    console.log(`[News API] After 30-min realtime filter: ${realtimeItems.length} items (from ${allItems.length} total)`);

    // Deduplicate by URL
    const seen = new Set<string>();
    const uniqueItems = realtimeItems.filter(item => {
      if (seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    });

    // Classify
    const classified = await classifyNews(uniqueItems);

    // Prepare for DB upsert with fetch_time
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
      fetch_time: fetchTimeStr,
    }));

    // Upsert to database in batches
    console.log(`[News API] Preparing to upsert ${records.length} realtime records for date ${today}`);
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

    // Fetch today's records from DB
    const { data: dbRecords, error: dbError } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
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
    filtered = filtered.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: filtered,
      total: filtered.length,
      fetchDate: today,
      fetchTime: fetchTimeStr,
      cached: false,
      realtimeWindowMinutes: 30,
    });
  } catch (err) {
    console.error('[News API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '新闻抓取失败', message: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
