import { NextRequest, NextResponse } from 'next/server';
import { BattleService } from '@/lib/services/battleService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { battleId, winnerId } = body;

    if (!battleId) {
      return NextResponse.json(
        { success: false, error: 'Battle ID is required' },
        { status: 400 }
      );
    }

    const result = await BattleService.finishBattle(battleId, winnerId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to finish battle' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Battle finished successfully'
    });
  } catch (error: any) {
    console.error('Error finishing battle:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}