import { supabase } from '@/lib/supabase/client';

export interface BattleSettings {
  id: string;
  time_per_question: number;
  questions_per_battle: number;
  max_rating_difference: number;
  min_rating_difference: number;
  queue_timeout: number;
  points_correct_answer: number;
  points_time_bonus: number;
  streak_bonus_multiplier: number;
  updated_at: string;
}

export interface PlatformSettings {
  id: string;
  maintenance_mode: boolean;
  allow_new_registrations: boolean;
  require_email_verification: boolean;
  email_notifications: boolean;
  battle_reminders: boolean;
  leaderboard_updates: boolean;
  updated_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class SettingsService {
  private static BATTLE_SETTINGS_KEY = 'battle_settings';
  private static PLATFORM_SETTINGS_KEY = 'platform_settings';

  // Get battle settings
  static async getBattleSettings(): Promise<ApiResponse<BattleSettings>> {
  try {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('key', this.BATTLE_SETTINGS_KEY)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return { 
          success: false, 
          error: 'Settings not found, creating defaults...' 
        };
      }
      return { 
        success: false, 
        error: error.message 
      };
    }

    return {
      success: true,
      data: data.value as BattleSettings,
    };
  } catch (error: any) {
    console.error('Error fetching battle settings:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch battle settings',
    };
  }
}

  // Update battle settings
  static async updateBattleSettings(settings: Partial<BattleSettings>): Promise<ApiResponse<BattleSettings>> {
    try {
      const existing = await this.getBattleSettings();
      
      const updatedSettings = {
        ...(existing.success ? existing.data : {}),
        ...settings,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('settings')
        .upsert({
          key: this.BATTLE_SETTINGS_KEY,
          value: updatedSettings,
          updated_at: new Date().toISOString(),
        })
        .select('value')
        .single();

      if (error) {
        throw error;
      }

      // Invalidate cache for real-time updates
      await this.invalidateCache();

      return {
        success: true,
        data: data.value as BattleSettings,
      };
    } catch (error: any) {
      console.error('Error updating battle settings:', error);
      return {
        success: false,
        error: error.message || 'Failed to update battle settings',
      };
    }
  }

  // Get platform settings
  static async getPlatformSettings(): Promise<ApiResponse<PlatformSettings>> {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('key', this.PLATFORM_SETTINGS_KEY)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Create default settings if not exists
          return this.createDefaultPlatformSettings();
        }
        throw error;
      }

      return {
        success: true,
        data: data.value as PlatformSettings,
      };
    } catch (error: any) {
      console.error('Error fetching platform settings:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch platform settings',
      };
    }
  }

  // Update platform settings
  static async updatePlatformSettings(settings: Partial<PlatformSettings>): Promise<ApiResponse<PlatformSettings>> {
    try {
      const existing = await this.getPlatformSettings();
      
      const updatedSettings = {
        ...(existing.success ? existing.data : {}),
        ...settings,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('settings')
        .upsert({
          key: this.PLATFORM_SETTINGS_KEY,
          value: updatedSettings,
          updated_at: new Date().toISOString(),
        })
        .select('value')
        .single();

      if (error) {
        throw error;
      }

      // Invalidate cache for real-time updates
      await this.invalidateCache();

      return {
        success: true,
        data: data.value as PlatformSettings,
      };
    } catch (error: any) {
      console.error('Error updating platform settings:', error);
      return {
        success: false,
        error: error.message || 'Failed to update platform settings',
      };
    }
  }

  // Get all settings
  static async getAllSettings(): Promise<ApiResponse<{
  battle: BattleSettings;
  platform: PlatformSettings;
}>> {
  try {
    const [battleResult, platformResult] = await Promise.all([
      this.getBattleSettings(),
      this.getPlatformSettings(),
    ]);

    if (!battleResult.success || !platformResult.success) {
      const error = battleResult.error || platformResult.error;
      return { 
        success: false, 
        error: error || 'Failed to fetch settings' 
      };
    }

    return {
      success: true,
      data: {
        battle: battleResult.data!,
        platform: platformResult.data!,
      },
    };
  } catch (error: any) {
    console.error('Error fetching all settings:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch settings',
    };
  }
}

  // Create default battle settings
  private static async createDefaultBattleSettings(): Promise<ApiResponse<BattleSettings>> {
    const defaultSettings: BattleSettings = {
      id: 'battle_settings',
      time_per_question: 30,
      questions_per_battle: 10,
      max_rating_difference: 200,
      min_rating_difference: 50,
      queue_timeout: 60,
      points_correct_answer: 100,
      points_time_bonus: 50,
      streak_bonus_multiplier: 1.5,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('settings')
      .insert({
        key: this.BATTLE_SETTINGS_KEY,
        value: defaultSettings,
      })
      .select('value')
      .single();

    if (error) {
      throw error;
    }

    return {
      success: true,
      data: data.value as BattleSettings,
    };
  }

  // Create default platform settings
  private static async createDefaultPlatformSettings(): Promise<ApiResponse<PlatformSettings>> {
    const defaultSettings: PlatformSettings = {
      id: 'platform_settings',
      maintenance_mode: false,
      allow_new_registrations: true,
      require_email_verification: true,
      email_notifications: true,
      battle_reminders: true,
      leaderboard_updates: true,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('settings')
      .insert({
        key: this.PLATFORM_SETTINGS_KEY,
        value: defaultSettings,
      })
      .select('value')
      .single();

    if (error) {
      throw error;
    }

    return {
      success: true,
      data: data.value as PlatformSettings,
    };
  }

  // Invalidate cache for real-time updates
  private static async invalidateCache(): Promise<void> {
    // This will trigger a revalidation in any components using SWR or similar
    // For now, we'll use Supabase realtime or manual refresh
    try {
      // You could emit a custom event or use a realtime subscription here
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('settings-updated'));
      }
    } catch (error) {
      console.error('Error invalidating cache:', error);
    }
  }

  // Subscribe to settings changes (for real-time updates)
  static subscribeToChanges(callback: () => void): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const handleUpdate = () => callback();
    
    window.addEventListener('settings-updated', handleUpdate);
    
    // Return unsubscribe function
    return () => {
      window.removeEventListener('settings-updated', handleUpdate);
    };
  }
}