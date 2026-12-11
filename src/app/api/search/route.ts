import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q');
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '50');

  if (!query || query.trim().length === 0) {
    return NextResponse.json({ success: true, data: [], total: 0, query: '' });
  }

  try {
    const client = getSupabaseClient();
    const keyword = `%${query.trim()}%`;

    // 搜索所有历史新闻，按日期倒序
    const { data: allResults, error } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
      .or(`title.ilike.${keyword},summary.ilike.${keyword},source.ilike.${keyword}`)
      .order('fetch_date', { ascending: false })
      .order('publish_time', { ascending: false });

    if (error) throw new Error(`Query failed: ${error.message}`);

    // 获取映射关系
    const { data: mappings, error: mappingError } = await client
      .from('news_category_mapping')
      .select('url_hash, target_category, mapping_type');

    if (mappingError) {
      console.error('[Search API] Failed to fetch mappings:', mappingError.message);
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

    // 应用映射：更新 category 字段
    const mappedResults = (allResults || []).map(item => {
      const moveTarget = moveMap.get(item.url_hash);
      if (moveTarget) {
        return { ...item, category: moveTarget };
      }
      return item;
    });

    // 对于 copy 类型，需要复制新闻到多个类别
    const finalResults: typeof allResults = [];
    const addedUrls = new Set<string>();

    for (const item of mappedResults) {
      const copyTargets = copyMap.get(item.url_hash);
      
      if (copyTargets) {
        // 添加原始类别
        if (!addedUrls.has(`${item.url_hash}-${item.category}`)) {
          finalResults.push(item);
          addedUrls.add(`${item.url_hash}-${item.category}`);
        }
        // 添加复制的目标类别
        for (const targetCat of copyTargets) {
          if (!addedUrls.has(`${item.url_hash}-${targetCat}`)) {
            finalResults.push({ ...item, category: targetCat });
            addedUrls.add(`${item.url_hash}-${targetCat}`);
          }
        }
      } else {
        if (!addedUrls.has(`${item.url_hash}-${item.category}`)) {
          finalResults.push(item);
          addedUrls.add(`${item.url_hash}-${item.category}`);
        }
      }
    }

    const limitedResults = finalResults.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: limitedResults,
      total: finalResults.length,
      query: query.trim(),
    });
  } catch (err) {
    console.error('[Search API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '搜索失败' },
      { status: 500 }
    );
  }
}
