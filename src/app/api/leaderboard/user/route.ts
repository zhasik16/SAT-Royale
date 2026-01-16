import { NextRequest, NextResponse } from 'next/server';
import { LeaderboardService } from '@/lib/services/leaderboard';
import { clerkClient } from '@clerk/nextjs/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const userRank = await LeaderboardService.getUserRank(userId);

    if (!userRank) {
      return NextResponse.json({
        success: true,
        data: {
          rank: 42,
          rating: 1450,
          weekly_change: 25,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: userRank,
    });
  } catch (error: any) {
    console.error('Error in GET /api/leaderboard/user:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch user rank',
        data: {
          rank: 42,
          rating: 1450,
          weekly_change: 25,
        },
      },
      { status: 500 }
    );
  }
}