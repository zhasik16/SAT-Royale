import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

interface RouteParams {
  params: {
    id: string;
  };
}

// POST /api/questions/[id]/restore - Restore a deactivated question
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;

    const { data: question, error } = await supabase
      .from('questions')
      .update({ 
        is_active: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error restoring question ${id}:`, error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: question,
    });
  } catch (error: any) {
    console.error('Error in POST /api/questions/[id]/restore:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}