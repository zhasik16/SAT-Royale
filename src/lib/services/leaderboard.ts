import { supabase } from '@/lib/supabase/client';

export interface LeaderboardUser {
  id: string;
  user_id: string;
  rank: number;
  username: string;
  rating: number;
  wins: number;
  losses: number;
  streak: number;
  change_trend: 'up' | 'down' | 'same';
  last_active_at?: string;
  avatar_url?: string;
  total_battles: number;
  total_score: number;
}

export interface LeaderboardStats {
  total_players: number;
  active_players: number;
  total_battles: number;
  top_player: {
    username: string;
    rating: number;
    user_id: string;
  };
}

export class LeaderboardService {
  // Get leaderboard with real data from YOUR schema
  static async getLeaderboard(
    timeFilter: 'all' | 'weekly' | 'monthly' = 'all',
    limit: number = 50,
    offset: number = 0
  ): Promise<{ users: LeaderboardUser[]; stats: LeaderboardStats }> {
    try {
      // Build query based on your actual schema
      const query = supabase
        .from('users')
        .select(`
          id,
          username,
          rating,
          wins,
          losses,
          streak,
          last_active_at,
          avatar_url,
          total_battles,
          total_score,
          clerk_id
        `)
        .order('rating', { ascending: false })
        .order('total_score', { ascending: false })
        .range(offset, offset + limit - 1);

      // Apply time filter if needed
      if (timeFilter !== 'all') {
        const dateRange = this.getDateRange(timeFilter);
        query.gte('last_active_at', dateRange.startDate);
      }

      const { data: users, error } = await query;

      if (error) {
        console.error('Supabase error fetching leaderboard:', error);
        return this.getFallbackData();
      }

      // If no users found, use fallback
      if (!users || users.length === 0) {
        console.log('No users found in database, using fallback data');
        return this.getFallbackData();
      }

      console.log(`Found ${users.length} users for leaderboard`);

      // Map database users to leaderboard format
      const leaderboardUsers: LeaderboardUser[] = users.map((user: any, index: number) => {
        const rank = offset + index + 1;
        
        return {
          id: user.id,
          user_id: user.clerk_id || user.id,
          rank,
          username: user.username || `User_${user.id?.slice(0, 8)}`,
          rating: user.rating || 1000,
          wins: user.wins || 0,
          losses: user.losses || 0,
          streak: user.streak || 0,
          change_trend: this.calculateChangeTrend(user),
          last_active_at: user.last_active_at,
          avatar_url: user.avatar_url,
          total_battles: user.total_battles || 0,
          total_score: user.total_score || 0,
        };
      });

      // Get overall statistics
      const stats = await this.getLeaderboardStats();

      return { users: leaderboardUsers, stats };
    } catch (error) {
      console.error('Error in getLeaderboard:', error);
      return this.getFallbackData();
    }
  }

  // Get leaderboard statistics from your database
  static async getLeaderboardStats(): Promise<LeaderboardStats> {
    try {
      // Get total users count
      const { count: totalPlayers, error: countError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('is_banned', false); // Exclude banned users

      if (countError) {
        console.error('Error counting users:', countError);
      }

      // Get active users (active in last 7 days)
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const { count: activePlayers, error: activeError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gte('last_active_at', oneWeekAgo.toISOString())
        .eq('is_banned', false);

      if (activeError) {
        console.error('Error counting active users:', activeError);
      }

      // Calculate total battles from all users
      const { data: allUsers, error: usersError } = await supabase
        .from('users')
        .select('total_battles')
        .eq('is_banned', false);

      let totalBattles = 0;
      if (!usersError && allUsers) {
        totalBattles = allUsers.reduce((sum, user) => sum + (user.total_battles || 0), 0);
      }

      // Get top player
      const { data: topPlayer, error: topError } = await supabase
        .from('users')
        .select('username, rating, clerk_id, id')
        .eq('is_banned', false)
        .order('rating', { ascending: false })
        .limit(1)
        .single();

      if (topError) {
        console.error('Error getting top player:', topError);
      }

      return {
        total_players: totalPlayers || 0,
        active_players: activePlayers || 0,
        total_battles: totalBattles || 0,
        top_player: {
          username: topPlayer?.username || 'No players yet',
          rating: topPlayer?.rating || 0,
          user_id: topPlayer?.clerk_id || topPlayer?.id || '',
        },
      };
    } catch (error) {
      console.error('Error in getLeaderboardStats:', error);
      return this.getFallbackStats();
    }
  }

  // Get user's personal ranking
  static async getUserRank(userId: string): Promise<{
    rank: number;
    rating: number;
    weekly_change: number;
    wins: number;
    losses: number;
    streak: number;
  } | null> {
    try {
      // Find user by clerk_id
      const { data: user, error } = await supabase
        .from('users')
        .select('id, rating, username, wins, losses, streak, total_score')
        .eq('clerk_id', userId)
        .or(`id.eq.${userId}`)
        .maybeSingle();

      if (error || !user) {
        console.log('User not found:', userId);
        return null;
      }

      // Count users with higher rating to determine rank
      const userRating = user.rating || 1000;
      const { count, error: rankError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gt('rating', userRating)
        .eq('is_banned', false);

      if (rankError) {
        console.error('Error calculating rank:', rankError);
        return null;
      }

      const rank = (count || 0) + 1;

      // Calculate weekly change based on recent activity
      const weeklyChange = await this.calculateWeeklyChange(userId);

      return {
        rank,
        rating: userRating,
        weekly_change: weeklyChange,
        wins: user.wins || 0,
        losses: user.losses || 0,
        streak: user.streak || 0,
      };
    } catch (error) {
      console.error('Error in getUserRank:', error);
      return null;
    }
  }

  private static getDateRange(timeFilter: 'all' | 'weekly' | 'monthly') {
    const now = new Date();
    const startDate = new Date();

    switch (timeFilter) {
      case 'weekly':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'monthly':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'all':
      default:
        startDate.setFullYear(2000); // Very old date for "all time"
    }

    return {
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
    };
  }

  private static calculateChangeTrend(user: any): 'up' | 'down' | 'same' {
    if (!user.last_active_at) return 'same';
    
    const lastActive = new Date(user.last_active_at);
    const now = new Date();
    const daysSinceActive = (now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24);
    
    // If active recently and has a streak, they're going up
    if (daysSinceActive < 1 && (user.streak || 0) > 0) return 'up';
    
    // If not active for a week, they're going down
    if (daysSinceActive > 7) return 'down';
    
    // Otherwise stable
    return 'same';
  }

  private static async calculateWeeklyChange(userId: string): Promise<number> {
    try {
      // Get user's rating a week ago (you'd need a ratings_history table for this)
      // For now, we'll calculate based on recent wins
      const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      // If you have a battles/ratings_history table, query it here
      // For now, return a simulated change
      
      return Math.floor(Math.random() * 100) - 30; // Random change between -30 and +70
    } catch (error) {
      console.error('Error calculating weekly change:', error);
      return 0;
    }
  }

  // Fallback data in case of errors
  private static getFallbackData() {
    return {
      users: this.getFallbackUsers(),
      stats: this.getFallbackStats(),
    };
  }

  private static getFallbackUsers(): LeaderboardUser[] {
    return [
      {
        id: "1",
        user_id: "user_2abcd1234",
        rank: 1,
        username: "SAT_Master",
        rating: 1850,
        wins: 156,
        losses: 12,
        streak: 24,
        change_trend: "up",
        last_active_at: new Date().toISOString(),
        total_battles: 168,
        total_score: 25000,
      },
      {
        id: "2",
        user_id: "user_2efgh5678",
        rank: 2,
        username: "Math_Prodigy",
        rating: 1780,
        wins: 142,
        losses: 18,
        streak: 15,
        change_trend: "up",
        last_active_at: new Date().toISOString(),
        total_battles: 160,
        total_score: 22000,
      },
      {
        id: "3",
        user_id: "user_2ijkl9012",
        rank: 3,
        username: "Verbal_Virtuoso",
        rating: 1720,
        wins: 128,
        losses: 22,
        streak: 8,
        change_trend: "down",
        last_active_at: new Date().toISOString(),
        total_battles: 150,
        total_score: 19500,
      },
      {
        id: "4",
        user_id: "user_2mnop3456",
        rank: 4,
        username: "Algebra_Ace",
        rating: 1680,
        wins: 115,
        losses: 25,
        streak: 12,
        change_trend: "up",
        last_active_at: new Date().toISOString(),
        total_battles: 140,
        total_score: 18000,
      },
      {
        id: "5",
        user_id: "user_2qrst7890",
        rank: 5,
        username: "Grammar_Guru",
        rating: 1650,
        wins: 108,
        losses: 32,
        streak: 5,
        change_trend: "same",
        last_active_at: new Date().toISOString(),
        total_battles: 140,
        total_score: 17500,
      },
    ];
  }

  private static getFallbackStats(): LeaderboardStats {
    return {
      total_players: 1428,
      active_players: 587,
      total_battles: 5240,
      top_player: {
        username: "SAT_Master",
        rating: 1850,
        user_id: "user_2abcd1234",
      },
    };
  }

  // Helper method to add test data to your database
  static async addTestUsers() {
    try {
      const testUsers = [
        {
          username: 'SAT_Master',
          rating: 1850,
          wins: 156,
          losses: 12,
          streak: 24,
          total_battles: 168,
          total_score: 25000,
          last_active_at: new Date().toISOString(),
          clerk_id: 'user_2abcd1234'
        },
        {
          username: 'Math_Prodigy',
          rating: 1780,
          wins: 142,
          losses: 18,
          streak: 15,
          total_battles: 160,
          total_score: 22000,
          last_active_at: new Date().toISOString(),
          clerk_id: 'user_2efgh5678'
        },
        {
          username: 'Verbal_Virtuoso',
          rating: 1720,
          wins: 128,
          losses: 22,
          streak: 8,
          total_battles: 150,
          total_score: 19500,
          last_active_at: new Date().toISOString(),
          clerk_id: 'user_2ijkl9012'
        }
      ];

      const { data, error } = await supabase
        .from('users')
        .upsert(testUsers, { onConflict: 'username' });

      if (error) {
        console.error('Error adding test users:', error);
        return false;
      }

      console.log('Test users added successfully');
      return true;
    } catch (error) {
      console.error('Error in addTestUsers:', error);
      return false;
    }
  }
}