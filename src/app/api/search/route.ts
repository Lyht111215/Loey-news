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
    const { data, error } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
      .or(`title.ilike.${keyword},summary.ilike.${keyword},source.ilike.${keyword}`)
      .order('fetch_date', { ascending: false })
      .order('publish_time', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Query failed: ${error.message}`);

    return NextResponse.json({
      success: true,
      data: data || [],
      total: (data || []).length,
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
