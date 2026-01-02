import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

// GET /api/questions - Get all questions with pagination and filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const difficulty = searchParams.get('difficulty');
    const is_active = searchParams.get('is_active');
    const search = searchParams.get('search');

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build query
    let query = supabase
      .from('questions')
      .select('*', { count: 'exact' });

    // Apply filters
    if (type) {
      query = query.eq('type', type);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (difficulty) {
      query = query.eq('difficulty', parseInt(difficulty));
    }

    if (is_active !== null && is_active !== undefined) {
      query = query.eq('is_active', is_active === 'true');
    }

    if (search) {
      query = query.or(`content.ilike.%${search}%,explanation.ilike.%${search}%,category.ilike.%${search}%`);
    }

    // Add pagination and ordering
    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: questions, error, count } = await query;

    if (error) {
      console.error('Error fetching questions:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    const totalPages = count ? Math.ceil(count / limit) : 0;

    return NextResponse.json({
      success: true,
      data: {
        questions: questions || [],
        total: count || 0,
        page,
        totalPages,
        limit,
      },
    });
  } catch (error: any) {
    console.error('Error in GET /api/questions:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/questions - Create a new question
export async function POST(request: NextRequest) {
  try {
    const questionData = await request.json();

    // Validate required fields
    const requiredFields = ['type', 'format', 'category', 'content', 'options', 'correct_answer', 'explanation'];
    for (const field of requiredFields) {
      if (!questionData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate options array
    if (!Array.isArray(questionData.options) || questionData.options.length !== 4) {
      return NextResponse.json(
        { success: false, error: 'Questions must have exactly 4 options' },
        { status: 400 }
      );
    }

    // Validate correct answer index
    if (questionData.correct_answer < 0 || questionData.correct_answer > 3) {
      return NextResponse.json(
        { success: false, error: 'Correct answer must be between 0 and 3' },
        { status: 400 }
      );
    }

    // Prepare data for database
    const questionToCreate = {
      ...questionData,
      subcategory: questionData.subcategory || '',
      image_url: questionData.image_url || '',
      second_content: questionData.second_content || '',
      second_image_url: questionData.second_image_url || '',
      tags: questionData.tags || [],
      is_active: questionData.is_active !== false, // Default to true
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data: question, error } = await supabase
      .from('questions')
      .insert([questionToCreate])
      .select()
      .single();

    if (error) {
      console.error('Error creating question:', error);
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
    console.error('Error in POST /api/questions:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}