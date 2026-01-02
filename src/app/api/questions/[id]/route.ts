import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/questions/[id] - Get a single question by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;

    const { data: question, error } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Question not found' },
          { status: 404 }
        );
      }
      console.error(`Error fetching question ${id}:`, error);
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
    console.error('Error in GET /api/questions/[id]:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/questions/[id] - Update a question
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;
    const updates = await request.json();

    // Check if question exists
    const { data: existingQuestion, error: checkError } = await supabase
      .from('questions')
      .select('id')
      .eq('id', id)
      .single();

    if (checkError) {
      return NextResponse.json(
        { success: false, error: 'Question not found' },
        { status: 404 }
      );
    }

    // Add updated_at timestamp
    const dataToUpdate = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const { data: question, error } = await supabase
      .from('questions')
      .update(dataToUpdate)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating question ${id}:`, error);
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
    console.error('Error in PUT /api/questions/[id]:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/questions/[id] - Soft delete (deactivate) a question
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = params;

    const { error } = await supabase
      .from('questions')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error(`Error deactivating question ${id}:`, error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Question deactivated successfully',
    });
  } catch (error: any) {
    console.error('Error in DELETE /api/questions/[id]:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}