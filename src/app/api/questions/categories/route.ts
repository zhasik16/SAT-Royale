import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

// GET /api/questions/categories - Get all unique categories
export async function GET(request: NextRequest) {
  try {
    const { data: categories, error } = await supabase
      .from('questions')
      .select('category')
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching categories:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    // Extract unique categories - ensure we return an array
    const uniqueCategories = Array.from(
      new Set(categories?.map(q => q.category).filter(Boolean) || [])
    );

    return NextResponse.json({
      success: true,
      data: uniqueCategories,
    });
  } catch (error: any) {
    console.error('Error in GET /api/questions/categories:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}