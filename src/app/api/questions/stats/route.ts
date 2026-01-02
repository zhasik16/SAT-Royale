import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

// GET /api/questions/stats - Get question statistics
export async function GET(request: NextRequest) {
  try {
    // Get total counts
    const { count: totalCount } = await supabase
      .from('questions')
      .select('*', { count: 'exact', head: true });

    const { count: activeCount } = await supabase
      .from('questions')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const { count: inactiveCount } = await supabase
      .from('questions')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', false);

    // Get counts by type
    const { data: typeData } = await supabase
      .from('questions')
      .select('type')
      .eq('is_active', true);

    const byType = {
      math: typeData?.filter(q => q.type === 'math').length || 0,
      verbal: typeData?.filter(q => q.type === 'verbal').length || 0,
      reading: typeData?.filter(q => q.type === 'reading').length || 0,
    };

    // Get counts by category
    const { data: categoryData } = await supabase
      .from('questions')
      .select('category')
      .eq('is_active', true);

    const byCategory: Record<string, number> = {};
    categoryData?.forEach(q => {
      byCategory[q.category] = (byCategory[q.category] || 0) + 1;
    });

    // Get counts by difficulty
    const { data: difficultyData } = await supabase
      .from('questions')
      .select('difficulty')
      .eq('is_active', true);

    const byDifficulty: Record<number, number> = {};
    difficultyData?.forEach(q => {
      byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] || 0) + 1;
    });

    // Fill missing difficulties
    for (let i = 1; i <= 5; i++) {
      if (!byDifficulty[i]) {
        byDifficulty[i] = 0;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        total: totalCount || 0,
        active: activeCount || 0,
        inactive: inactiveCount || 0,
        byType,
        byCategory,
        byDifficulty,
      },
    });
  } catch (error: any) {
    console.error('Error in GET /api/questions/stats:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}