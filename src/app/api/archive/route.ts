import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category');
  const date = request.nextUrl.searchParams.get('date');
  const datesOnly = request.nextUrl.searchParams.get('dates_only') === 'true';
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '100');

  if (!category) {
    return NextResponse.json(
      { success: false, error: '缺少参数 category' },
      { status: 400 }
    );
  }

  try {
    const client = getSupabaseClient();

    // 获取可用日期列表（考虑映射关系）
    if (datesOnly) {
      // 先获取所有新闻
      const { data: allNews, error: newsError } = await client
        .from('news_archive')
        .select('url_hash, fetch_date, category');

      if (newsError) throw new Error(`Query failed: ${newsError.message}`);

      // 获取映射关系
      const { data: mappings, error: mappingError } = await client
        .from('news_category_mapping')
        .select('url_hash, target_category, mapping_type');

      if (mappingError) {
        console.error('[Archive API] Failed to fetch mappings:', mappingError.message);
      }

      // 构建映射查找表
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

      // 过滤出属于当前类别的新闻
      const filteredNews = (allNews || []).filter(item => {
        const moveTarget = moveMap.get(item.url_hash);
        const copyTargets = copyMap.get(item.url_hash);

        if (moveTarget && moveTarget !== category) return false;
        if (moveTarget === category) return true;
        if (copyTargets && copyTargets.has(category)) return true;
        if (copyTargets && !copyTargets.has(category)) return item.category === category;
        return item.category === category;
      });

      // 按日期分组统计
      const dateCounts = new Map<string, number>();
      for (const row of filteredNews) {
        const d = row.fetch_date;
        dateCounts.set(d, (dateCounts.get(d) || 0) + 1);
      }

      const dates = Array.from(dateCounts.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => b.date.localeCompare(a.date));

      return NextResponse.json({ success: true, dates });
    }

    // 按日期查询新闻
    if (!date) {
      return NextResponse.json(
        { success: false, error: '缺少参数 date' },
        { status: 400 }
      );
    }

    // 查询所有该日期的新闻
    const { data: allNews, error } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
      .eq('fetch_date', date)
      .order('publish_time', { ascending: false });

    if (error) throw new Error(`Query failed: ${error.message}`);

    // 获取映射关系
    const { data: mappings, error: mappingError } = await client
      .from('news_category_mapping')
      .select('url_hash, target_category, mapping_type');

    if (mappingError) {
      console.error('[Archive API] Failed to fetch mappings:', mappingError.message);
    }

    // 构建映射查找表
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

    // 应用映射过滤
    const filteredNews = (allNews || []).filter(item => {
      const moveTarget = moveMap.get(item.url_hash);
      const copyTargets = copyMap.get(item.url_hash);

      if (moveTarget && moveTarget !== category) return false;
      if (moveTarget === category) return true;
      if (copyTargets && copyTargets.has(category)) return true;
      if (copyTargets && !copyTargets.has(category)) return item.category === category;
      return item.category === category;
    });

    // 更新 moved 项目的 category 字段
    for (const item of filteredNews) {
      const moveTarget = moveMap.get(item.url_hash);
      if (moveTarget) {
        item.category = moveTarget;
      }
    }

    const limitedNews = filteredNews.slice(0, limit);

    return NextResponse.json({ success: true, data: limitedNews, total: filteredNews.length });
  } catch (err) {
    console.error('[Archive API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '查询失败' },
      { status: 500 }
    );
  }
}
