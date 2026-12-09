import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { createHash } from 'crypto';

function hashUrl(url: string): string {
  const hash = createHash('sha256').update(url).digest('hex').slice(0, 16);
  return `${hash}_${btoa(url.slice(0, 20)).replace(/[^a-zA-Z0-9]/g, '').slice(0, 20)}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, fromCategory, toCategory, type } = body as {
      url: string;
      fromCategory: string;
      toCategory: string;
      type: 'move' | 'copy';
    };

    if (!url || !fromCategory || !toCategory || !type) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (fromCategory === toCategory) {
      return NextResponse.json(
        { success: false, error: 'Source and target categories must be different' },
        { status: 400 }
      );
    }

    const urlHash = hashUrl(url);
    const supabase = getSupabaseClient();

    // For move: delete any existing mapping for this url_hash and create new one
    // For copy: just create a new mapping (allow multiple targets)
    if (type === 'move') {
      await supabase
        .from('news_category_mapping')
        .delete()
        .eq('url_hash', urlHash);
    }

    // Create the mapping
    const { error } = await supabase
      .from('news_category_mapping')
      .insert({
        url_hash: urlHash,
        original_category: fromCategory,
        target_category: toCategory,
        mapping_type: type,
      });

    if (error) {
      console.error('Mapping insert error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create mapping' },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      message: `${type === 'move' ? 'Moved' : 'Copied'} successfully` 
    });
  } catch (err) {
    console.error('Mapping API error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to process mapping' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const urlHash = searchParams.get('url_hash');

    if (!urlHash) {
      return NextResponse.json(
        { success: false, error: 'Missing url_hash parameter' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('news_category_mapping')
      .select('*')
      .eq('url_hash', urlHash);

    if (error) {
      console.error('Mapping GET error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch mappings' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error('Mapping GET error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch mappings' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const urlHash = searchParams.get('url_hash');
    const targetCategory = searchParams.get('target_category');

    if (!urlHash || !targetCategory) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('news_category_mapping')
      .delete()
      .eq('url_hash', urlHash)
      .eq('target_category', targetCategory);

    if (error) {
      console.error('Mapping DELETE error:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to delete mapping' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Mapping DELETE error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete mapping' },
      { status: 500 }
    );
  }
}
