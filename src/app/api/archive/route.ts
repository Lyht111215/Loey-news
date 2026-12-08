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

    // 获取可用日期列表
    if (datesOnly) {
      const { data, error } = await client
        .from('news_archive')
        .select('fetch_date')
        .eq('category', category)
        .order('fetch_date', { ascending: false });

      if (error) throw new Error(`Query failed: ${error.message}`);

      // 按日期分组统计
      const dateCounts = new Map<string, number>();
      for (const row of data || []) {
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

    const { data, error } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date, fetch_time')
      .eq('category', category)
      .eq('fetch_date', date)
      .order('publish_time', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Query failed: ${error.message}`);

    return NextResponse.json({ success: true, data: data || [], total: (data || []).length });
  } catch (err) {
    console.error('[Archive API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '查询失败' },
      { status: 500 }
    );
  }
}
