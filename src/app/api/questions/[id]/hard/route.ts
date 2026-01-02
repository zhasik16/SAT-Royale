import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

interface RouteParams {
  params: {
    id: string;
  };
}

// DELETE /api/questions/[id]/hard - Permanently delete a question
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;

    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Error hard deleting question ${id}:`, error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Question permanently deleted',
    });
  } catch (error: any) {
    console.error('Error in DELETE /api/questions/[id]/hard:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}