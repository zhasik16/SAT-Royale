import { NextRequest, NextResponse } from 'next/server';
import { BattleService } from '@/lib/services/battleService';

// POST /api/battle/submit - Submit answer
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      battleId, 
      userId, 
      questionIndex, 
      selectedOption, 
      responseTime 
    } = body;

    // Validate input
    if (!battleId || !userId || questionIndex === undefined || !responseTime) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    console.log(`📝 User ${userId} submitting answer for battle ${battleId}, question ${questionIndex}`);

    // Submit answer using BattleService
    const result = await BattleService.submitAnswer(
      battleId,
      userId,
      questionIndex,
      selectedOption,
      responseTime
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to submit answer' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      isCorrect: result.isCorrect,
      score: result.score,
      battleFinished: result.battleFinished,
      winnerId: result.winnerId
    });
  } catch (error: any) {
    console.error('Error submitting answer:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}