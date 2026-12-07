import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category');
  const date = request.nextUrl.searchParams.get('date');
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '100');

  if (!category || !date) {
    return NextResponse.json(
      { success: false, error: '缺少参数 category 和 date' },
      { status: 400 }
    );
  }

  try {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('news_archive')
      .select('id, url_hash, url, title, summary, source, category, sub_category, publish_time, fetch_date')
      .eq('category', category)
      .eq('fetch_date', date)
      .order('created_at', { ascending: false })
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
