import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { getChinaDate } from '@/lib/fetchers';

export async function GET(request: NextRequest) {
  const granularity = request.nextUrl.searchParams.get('granularity') || 'day'; // day, month, year

  try {
    const client = getSupabaseClient();
    const today = getChinaDate();

    // Total count
    const { count: totalCount, error: totalError } = await client
      .from('news_archive')
      .select('*', { count: 'exact', head: true });
    if (totalError) throw new Error(`Total count failed: ${totalError.message}`);

    // Today count
    const { count: todayCount, error: todayError } = await client
      .from('news_archive')
      .select('*', { count: 'exact', head: true })
      .eq('fetch_date', today);
    if (todayError) throw new Error(`Today count failed: ${todayError.message}`);

    // Category distribution based on granularity
    let dateFilter = today;
    if (granularity === 'month') {
      dateFilter = today.slice(0, 7); // YYYY-MM
    } else if (granularity === 'year') {
      dateFilter = today.slice(0, 4); // YYYY
    }

    const filterOp = granularity === 'day' ? 'eq' : 'like';
    const filterValue = granularity === 'day' ? today : `${dateFilter}%`;

    let query = client
      .from('news_archive')
      .select('category')
      .order('category');

    if (granularity === 'day') {
      query = query.eq('fetch_date', filterValue);
    } else {
      query = query.like('fetch_date', filterValue);
    }

    const { data: categoryData, error: categoryError } = await query;
    if (categoryError) throw new Error(`Category stats failed: ${categoryError.message}`);

    // Count by category
    const categoryCounts: Record<string, number> = {};
    for (const item of (categoryData || [])) {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    }

    const distribution = Object.entries(categoryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Get available dates for calendar
    const { data: datesData, error: datesError } = await client
      .from('news_archive')
      .select('fetch_date')
      .order('fetch_date', { ascending: false })
      .limit(365);
    if (datesError) throw new Error(`Dates query failed: ${datesError.message}`);

    const availableDates = [...new Set((datesData || []).map(d => d.fetch_date))];

    return NextResponse.json({
      success: true,
      data: {
        totalCount: totalCount || 0,
        todayCount: todayCount || 0,
        distribution,
        availableDates,
        currentDate: today,
      },
    });
  } catch (err) {
    console.error('[Stats API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json(
      { success: false, error: '统计查询失败' },
      { status: 500 }
    );
  }
}
