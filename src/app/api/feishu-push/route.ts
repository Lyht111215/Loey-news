import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { sendToFeishuChat, getFeishuConfigStatus } from '@/lib/feishu';

/**
 * 飞书推送 API
 * 
 * GET /api/feishu-push
 * - 查询最新新闻并推送到飞书群聊
 * 
 * GET /api/feishu-push?status=true
 * - 返回飞书配置状态
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  // 返回配置状态
  if (searchParams.get('status') === 'true') {
    return NextResponse.json({
      success: true,
      data: getFeishuConfigStatus(),
    });
  }

  try {
    const supabase = await getSupabaseClient();
    
    // 获取今天的日期（中国时区）
    const now = new Date();
    const chinaTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const today = chinaTime.toISOString().slice(0, 10);
    
    // 查询今天的新闻（按创建时间倒序，最多 50 条）
    const { data: news, error } = await supabase
      .from('news_archive')
      .select('category, title, url, source')
      .eq('fetch_date', today)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    if (!news || news.length === 0) {
      return NextResponse.json({
        success: true,
        message: '今日暂无新闻',
      });
    }

    // 推送到飞书
    const result = await sendToFeishuChat(news);

    return NextResponse.json({
      success: result.success,
      message: result.message,
      newsCount: news.length,
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : String(error) 
      },
      { status: 500 }
    );
  }
}
