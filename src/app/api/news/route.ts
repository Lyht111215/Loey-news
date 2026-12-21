import { NextRequest, NextResponse } from 'next/server';
import { NEWS_SOURCES } from '@/lib/news-sources';
import { fetchSource, getUrlHash, getChinaDate } from '@/lib/fetchers';
import { classifyNews } from '@/lib/classifier';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// Allow longer execution for parallel source fetching + LLM classification
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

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
const REALTIME_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours: balance freshness with official source coverage (gov sites update slower)
const REALTIME_DATE_RANGE_DAYS = 3; // date-only news: accept published within last 3 days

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
    const today = getChinaDate();
    
    // Check if publishTime is just a date (YYYY-MM-DD) without time
    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(publishTime);
    
    if (isDateOnly) {
      // Accept date-only news published within the last N days (official sources update slower)
      const daysDiff = Math.floor((getChinaNow().getTime() - new Date(publishTime + 'T00:00:00+08:00').getTime()) / 86400000);
      return daysDiff >= 0 && daysDiff < REALTIME_DATE_RANGE_DAYS;
    }
    
    const pub = new Date(publishTime.replace(' ', 'T'));
    
    // If the parsed date is invalid, exclude
    if (isNaN(pub.getTime())) return false;
    
    // Check if within 24 hours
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

  // Return cache if valid, but still apply mappings
  if (!force && cache && Date.now() - cache.timestamp < CACHE_TTL) {
    // Fetch mappings even when cache is valid
    const client = getSupabaseClient();
    const { data: mappings } = await client
      .from('news_category_mapping')
      .select('url_hash, original_category, target_category, mapping_type');

    // Build mapping lookup
    const moveMap = new Map<string, string>();
    const copyMap = new Map<string, Set<string>>();

    for (const m of mappings || []) {
      if (m.mapping_type === 'move') {
        moveMap.set(m.url_hash, m.target_category);
      } else if (m.mapping_type === 'copy') {
        if (!copyMap.has(m.url_hash)) {
          copyMap.set(m.url_hash, new Set());
        }
        copyMap.get(m.url_hash)!.add(m.target_category);
      }
    }

    // Apply mappings to cached data
    let filtered = cache.data.filter(item => {
      const moveTarget = moveMap.get(item.url_hash);
      const copyTargets = copyMap.get(item.url_hash);

      if (category) {
        // Move: exclude from original, include in target
        if (moveTarget && moveTarget !== category) return false;
        if (moveTarget === category) return true;
        // Copy: include in both original and target
        if (copyTargets && copyTargets.has(category)) return true;
        if (copyTargets && !copyTargets.has(category)) {
          // Has copy mapping but not to this category, check if original category matches
          return item.category === category;
        }
        // No mapping, check original category
        return item.category === category;
      }

      if (moveTarget) {
        item.category = moveTarget;
      }
      return true;
    });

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

    // Upsert to database in parallel batches
    console.log(`[News API] Preparing to upsert ${records.length} realtime records for date ${today}`);
    if (records.length > 0) {
      const batchSize = 200;
      const upsertBatches: Array<Promise<void>> = [];
      for (let i = 0; i < records.length; i += batchSize) {
        const batch = records.slice(i, i + batchSize);
        upsertBatches.push((async () => {
          const { error } = await client
            .from('news_archive')
            .upsert(batch, { onConflict: 'url_hash' });
          if (error) {
            console.error(`[News API] Upsert batch failed:`, error.message);
          }
        })());
      }
      await Promise.all(upsertBatches);
    }

    // Fetch today's records from DB and category mappings in parallel
    const [dbResult, mappingsResult] = await Promise.all([
      client
        .from('news_archive')
        .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
        .eq('fetch_date', today)
        .order('created_at', { ascending: false }),
      client
        .from('news_category_mapping')
        .select('url_hash, original_category, target_category, mapping_type'),
    ]);

    const { data: dbRecords, error: dbError } = dbResult;
    const { data: mappings, error: mappingError } = mappingsResult;

    if (dbError) throw new Error(`DB query failed: ${dbError.message}`);

    if (mappingError) {
      console.error('[News API] Failed to fetch mappings:', mappingError.message);
    }

    // Build mapping lookup
    const moveMap = new Map<string, string>(); // url_hash -> target_category (for move)
    const copyMap = new Map<string, Set<string>>(); // url_hash -> Set of target_categories (for copy)

    for (const m of mappings || []) {
      if (m.mapping_type === 'move') {
        moveMap.set(m.url_hash, m.target_category);
      } else if (m.mapping_type === 'copy') {
        if (!copyMap.has(m.url_hash)) {
          copyMap.set(m.url_hash, new Set());
        }
        copyMap.get(m.url_hash)!.add(m.target_category);
      }
    }

    // Apply mappings to filter records
    const mappedRecords = (dbRecords || []).filter(item => {
      const moveTarget = moveMap.get(item.url_hash);
      const copyTargets = copyMap.get(item.url_hash);

      if (category) {
        // If moved to a different category, exclude from original
        if (moveTarget && moveTarget !== category) return false;
        // If moved to this category, include
        if (moveTarget === category) return true;
        // If copied to this category, include
        if (copyTargets && copyTargets.has(category)) return true;
        // If copied but not to this category, check original
        if (copyTargets && !copyTargets.has(category)) return item.category === category;
        // No mapping, check original category
        return item.category === category;
      }

      // No category filter: include all, but adjust category for moved items
      if (moveTarget) {
        item.category = moveTarget;
      }
      return true;
    });

    // Update cache
    cache = {
      data: mappedRecords,
      timestamp: Date.now(),
    };

    let filtered = mappedRecords.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: filtered,
      total: filtered.length,
      fetchDate: today,
      fetchTime: fetchTimeStr,
      cached: false,
      realtimeWindowMinutes: Math.round(REALTIME_WINDOW_MS / 60000),
    });
  } catch (err) {
    console.error('[News API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '新闻抓取失败', message: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
