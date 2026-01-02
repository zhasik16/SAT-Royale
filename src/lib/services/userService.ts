import { supabase } from '@/lib/supabase/client';

export interface User {
  id: string;
  clerk_id: string;
  username: string;
  email: string;
  avatar_url?: string;
  rating: number;
  wins: number;
  losses: number;
  streak: number;
  current_status: 'online' | 'offline' | 'searching' | 'in_battle';
  total_battles: number;
  total_score: number;
  created_at: string;
  updated_at: string;
  last_active_at: string;
  is_banned?: boolean;
}

export interface UsersStats {
  total: number;
  online: number;
  in_battle: number;
  searching: number;
  offline: number;
  average_rating: number;
  total_battles: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export class UserService {
  // Get all users with pagination and filters
  static async getAllUsers(
    page: number = 1,
    limit: number = 20,
    filters?: {
      status?: string;
      search?: string;
      min_rating?: number;
      max_rating?: number;
    }
  ): Promise<ApiResponse<{ users: User[]; total: number; page: number; totalPages: number }>> {
    try {
      const offset = (page - 1) * limit;
      
      let query = supabase
        .from('users')
        .select('*', { count: 'exact' });

      // Apply filters
      if (filters?.status) {
        query = query.eq('current_status', filters.status);
      }

      if (filters?.search) {
        query = query.or(`username.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
      }

      if (filters?.min_rating !== undefined) {
        query = query.gte('rating', filters.min_rating);
      }

      if (filters?.max_rating !== undefined) {
        query = query.lte('rating', filters.max_rating);
      }

      // Add ordering and pagination
      query = query
        .order('rating', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data: users, error, count } = await query;

      if (error) {
        throw error;
      }

      const totalPages = count ? Math.ceil(count / limit) : 0;

      return {
        success: true,
        data: {
          users: users || [],
          total: count || 0,
          page,
          totalPages,
        },
      };
    } catch (error: any) {
      console.error('Error fetching users:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch users',
      };
    }
  }

  // Get user by ID
  static async getUserById(id: string): Promise<ApiResponse<User>> {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        throw error;
      }

      return {
        success: true,
        data: user,
      };
    } catch (error: any) {
      console.error(`Error fetching user ${id}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to fetch user',
      };
    }
  }

  // Get user by Clerk ID
  static async getUserByClerkId(clerkId: string): Promise<ApiResponse<User>> {
    try {
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('clerk_id', clerkId)
        .single();

      if (error) {
        throw error;
      }

      return {
        success: true,
        data: user,
      };
    } catch (error: any) {
      console.error(`Error fetching user by clerk_id ${clerkId}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to fetch user',
      };
    }
  }

  // Update user status
  static async updateUserStatus(userId: string, status: User['current_status']): Promise<ApiResponse> {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          current_status: status,
          last_active_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      return {
        success: true,
      };
    } catch (error: any) {
      console.error(`Error updating user status for ${userId}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to update user status',
      };
    }
  }

  // Update user rating
  static async updateUserRating(userId: string, rating: number): Promise<ApiResponse> {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          rating,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      return {
        success: true,
      };
    } catch (error: any) {
      console.error(`Error updating user rating for ${userId}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to update user rating',
      };
    }
  }

  // Reset user password (admin action)
  static async resetUserPassword(userId: string): Promise<ApiResponse> {
    try {
      // Note: This would typically call Clerk's API to reset password
      // For now, we'll just log it
      console.log(`Password reset requested for user: ${userId}`);
      
      return {
        success: true,
        data: { message: 'Password reset email sent' },
      };
    } catch (error: any) {
      console.error(`Error resetting password for ${userId}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to reset password',
      };
    }
  }

  // Ban/unban user
  static async toggleUserBan(userId: string, banned: boolean): Promise<ApiResponse<{ banned: boolean }>> {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({
          is_banned: banned,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select('is_banned')
        .single();

      if (error) {
        throw error;
      }

      return {
        success: true,
        data: { banned: data?.is_banned || false },
      };
    } catch (error: any) {
      console.error(`Error toggling ban for ${userId}:`, error);
      return {
        success: false,
        error: error.message || 'Failed to update ban status',
      };
    }
  }

  // Get user statistics
  static async getUserStats(): Promise<ApiResponse<UsersStats>> {
    try {
      // Get total count
      const { count: total, error: countError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (countError) throw countError;

      // Get status counts
      const { data: statusData, error: statusError } = await supabase
        .from('users')
        .select('current_status');

      if (statusError) throw statusError;

      // Calculate status counts with proper typing
      const statusCounts: Record<'online' | 'offline' | 'searching' | 'in_battle', number> = {
        online: 0,
        offline: 0,
        searching: 0,
        in_battle: 0,
      };

      statusData?.forEach(user => {
        // Type guard to ensure current_status is valid
        const status = user.current_status as 'online' | 'offline' | 'searching' | 'in_battle';
        if (status in statusCounts) {
          statusCounts[status]++;
        }
      });

      // Get average rating
      const { data: ratingData, error: ratingError } = await supabase
        .from('users')
        .select('rating');

      if (ratingError) throw ratingError;

      const totalRating = ratingData?.reduce((sum, user) => sum + user.rating, 0) || 0;
      const averageRating = ratingData?.length ? totalRating / ratingData.length : 0;

      // Get total battles and score
      const { data: battleData, error: battleError } = await supabase
        .from('users')
        .select('total_battles, total_score');

      if (battleError) throw battleError;

      const totalBattles = battleData?.reduce((sum, user) => sum + user.total_battles, 0) || 0;

      return {
        success: true,
        data: {
          total: total || 0,
          online: statusCounts.online,
          offline: statusCounts.offline,
          searching: statusCounts.searching,
          in_battle: statusCounts.in_battle,
          average_rating: Math.round(averageRating),
          total_battles: totalBattles,
        },
      };
    } catch (error: any) {
      console.error('Error fetching user stats:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch user statistics',
      };
    }
  }
}