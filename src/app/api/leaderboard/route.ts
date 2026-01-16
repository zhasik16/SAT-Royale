import { NextRequest, NextResponse } from 'next/server';
import { LeaderboardService } from '@/lib/services/leaderboard';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const timeFilter = searchParams.get('timeFilter') as 'all' | 'weekly' | 'monthly' || 'all';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const { users, stats } = await LeaderboardService.getLeaderboard(timeFilter, limit, offset);

    return NextResponse.json({
      success: true,
      data: {
        leaderboard: users,
        stats,
      },
    });
  } catch (error: any) {
    console.error('Error in GET /api/leaderboard:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to fetch leaderboard',
        data: getFallbackData(),
      },
      { status: 500 }
    );
  }
}

function getFallbackData() {
  return {
    leaderboard: [
      {
        id: "1",
        rank: 1,
        username: "SAT_Master",
        rating: 1850,
        wins: 156,
        losses: 12,
        streak: 24,
        change: "up",
      },
      {
        id: "2",
        rank: 2,
        username: "Math_Prodigy",
        rating: 1780,
        wins: 142,
        losses: 18,
        streak: 15,
        change: "up",
      },
      {
        id: "3",
        rank: 3,
        username: "Verbal_Virtuoso",
        rating: 1720,
        wins: 128,
        losses: 22,
        streak: 8,
        change: "down",
      },
      {
        id: "4",
        rank: 4,
        username: "Algebra_Ace",
        rating: 1680,
        wins: 115,
        losses: 25,
        streak: 12,
        change: "up",
      },
      {
        id: "5",
        rank: 5,
        username: "Grammar_Guru",
        rating: 1650,
        wins: 108,
        losses: 32,
        streak: 5,
        change: "same",
      },
    ],
    stats: {
      total_players: 1428,
      active_players: 587,
      total_battles: 5240,
      top_player: {
        username: "SAT_Master",
        rating: 1850,
      },
    },
  };
}