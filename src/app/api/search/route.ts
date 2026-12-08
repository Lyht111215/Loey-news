import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { getChinaDate } from '@/lib/fetchers';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.trim();
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '50');

  if (!query || query.length < 1) {
    return NextResponse.json(
      { success: false, error: '请输入搜索关键词' },
      { status: 400 }
    );
  }

  try {
    const client = getSupabaseClient();
    const today = getChinaDate();

    // Search in today's news by title, summary, or source
    const { data, error } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
      .eq('fetch_date', today)
      .or(`title.ilike.%${query}%,summary.ilike.%${query}%,source.ilike.%${query}%`)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Search failed: ${error.message}`);

    return NextResponse.json({
      success: true,
      data: data || [],
      total: (data || []).length,
      query,
      searchDate: today,
    });
  } catch (err) {
    console.error('[Search API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '搜索失败' },
      { status: 500 }
    );
  }
}
