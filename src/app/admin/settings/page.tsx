"use client";

import { useState, useEffect } from "react";
import {
  SettingsService,
  type BattleSettings,
  type PlatformSettings,
} from "@/lib/services/settingsService";
import { Save, Bell, Clock, Shield, Globe, AlertCircle } from "lucide-react";

// Define a type-safe version of the ApiResponse
type SafeApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export default function SettingsPage() {
  const [battleSettings, setBattleSettings] = useState<BattleSettings | null>(
    null
  );
  const [platformSettings, setPlatformSettings] =
    useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load settings
  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      // Cast the result to our safe type
      const result =
        (await SettingsService.getAllSettings()) as SafeApiResponse<{
          battle: BattleSettings;
          platform: PlatformSettings;
        }>;

      if (result.success && result.data) {
        setBattleSettings(result.data.battle);
        setPlatformSettings(result.data.platform);
      } else {
        // Now TypeScript knows result has an error property
        throw new Error(result.error || "Failed to load settings");
      }
    } catch (error: any) {
      console.error("Error loading settings:", error);
      setError(error.message || "Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();

    // Subscribe to real-time updates
    const unsubscribe = SettingsService.subscribeToChanges(() => {
      loadSettings();
    });

    return () => unsubscribe();
  }, []);

  // Save battle settings
  const saveBattleSettings = async () => {
    if (!battleSettings) return;

    setSaving(true);
    setError(null);
    try {
      // Cast to safe type
      const result = (await SettingsService.updateBattleSettings(
        battleSettings
      )) as SafeApiResponse<BattleSettings>;

      if (result.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        // Update with new data if returned
        if (result.data) {
          setBattleSettings(result.data);
        }
      } else {
        throw new Error(result.error || "Failed to save battle settings");
      }
    } catch (error: any) {
      console.error("Error saving battle settings:", error);
      setError(error.message || "Failed to save battle settings");
    } finally {
      setSaving(false);
    }
  };

  // Save platform settings
  const savePlatformSettings = async () => {
    if (!platformSettings) return;

    setSaving(true);
    setError(null);
    try {
      // Cast to safe type
      const result = (await SettingsService.updatePlatformSettings(
        platformSettings
      )) as SafeApiResponse<PlatformSettings>;

      if (result.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        // Update with new data if returned
        if (result.data) {
          setPlatformSettings(result.data);
        }
      } else {
        throw new Error(result.error || "Failed to save platform settings");
      }
    } catch (error: any) {
      console.error("Error saving platform settings:", error);
      setError(error.message || "Failed to save platform settings");
    } finally {
      setSaving(false);
    }
  };

  // Handle battle settings change
  const handleBattleChange = (key: keyof BattleSettings, value: any) => {
    if (battleSettings) {
      setBattleSettings({ ...battleSettings, [key]: value });
    }
  };

  // Handle platform settings change
  const handlePlatformChange = (key: keyof PlatformSettings, value: any) => {
    if (platformSettings) {
      setPlatformSettings({ ...platformSettings, [key]: value });
    }
  };

  // Save all settings
  const handleSaveAll = async () => {
    setSaving(true);
    setError(null);
    try {
      const [battleResult, platformResult] = await Promise.all([
        battleSettings
          ? (SettingsService.updateBattleSettings(battleSettings) as Promise<
              SafeApiResponse<BattleSettings>
            >)
          : Promise.resolve({ success: true } as SafeApiResponse),
        platformSettings
          ? (SettingsService.updatePlatformSettings(
              platformSettings
            ) as Promise<SafeApiResponse<PlatformSettings>>)
          : Promise.resolve({ success: true } as SafeApiResponse),
      ]);

      if (battleResult.success && platformResult.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);

        // Update with new data if returned
        if (battleResult.data) {
          setBattleSettings(battleResult.data);
        }
        if (platformResult.data) {
          setPlatformSettings(platformResult.data);
        }
      } else {
        const errors = [battleResult.error, platformResult.error]
          .filter(Boolean)
          .join(", ");
        throw new Error(errors || "Failed to save settings");
      }
    } catch (error: any) {
      console.error("Error saving settings:", error);
      setError(error.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">
            Failed to Load Settings
          </h2>
          <p className="text-gray-600 mt-2">{error}</p>
          <button
            onClick={loadSettings}
            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!battleSettings || !platformSettings) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-800">
          Settings Not Found
        </h2>
        <p className="text-gray-600 mt-2">Failed to load settings data</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Platform Settings
          </h1>
          <p className="text-gray-600 mt-2">
            Configure battle rules, platform behavior, and system preferences
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Saving...
            </>
          ) : (
            <>
              <Save size={18} className="mr-2" />
              Save All Settings
            </>
          )}
        </button>
      </div>

      {/* Save Indicator */}
      {saved && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700">Settings saved successfully!</p>
        </div>
      )}

      {/* Battle Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Clock className="h-5 w-5 text-gray-500 mr-2" />
            <h2 className="text-lg font-semibold text-gray-800">
              Battle Settings
            </h2>
          </div>
          <button
            onClick={saveBattleSettings}
            disabled={saving}
            className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            Save Battle Settings
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Per Question (seconds)
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="10"
                max="60"
                step="5"
                value={battleSettings.time_per_question}
                onChange={(e) =>
                  handleBattleChange(
                    "time_per_question",
                    parseInt(e.target.value)
                  )
                }
                className="flex-1"
              />
              <span className="w-16 text-center font-medium">
                {battleSettings.time_per_question}s
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              How long players have to answer each question
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Questions Per Battle
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="5"
                max="20"
                step="1"
                value={battleSettings.questions_per_battle}
                onChange={(e) =>
                  handleBattleChange(
                    "questions_per_battle",
                    parseInt(e.target.value)
                  )
                }
                className="flex-1"
              />
              <span className="w-16 text-center font-medium">
                {battleSettings.questions_per_battle}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Rating Difference
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="50"
                max="500"
                step="50"
                value={battleSettings.max_rating_difference}
                onChange={(e) =>
                  handleBattleChange(
                    "max_rating_difference",
                    parseInt(e.target.value)
                  )
                }
                className="flex-1"
              />
              <span className="w-16 text-center font-medium">
                ±{battleSettings.max_rating_difference}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Higher values mean faster matchmaking but less fair matches
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Points for Correct Answer
            </label>
            <input
              type="number"
              min="1"
              max="500"
              value={battleSettings.points_correct_answer}
              onChange={(e) =>
                handleBattleChange(
                  "points_correct_answer",
                  parseInt(e.target.value)
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time Bonus Points
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={battleSettings.points_time_bonus}
              onChange={(e) =>
                handleBattleChange(
                  "points_time_bonus",
                  parseInt(e.target.value)
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
            <p className="text-xs text-gray-500 mt-1">
              Bonus points awarded for answering quickly
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Streak Bonus Multiplier
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="1.0"
                max="3.0"
                step="0.1"
                value={battleSettings.streak_bonus_multiplier}
                onChange={(e) =>
                  handleBattleChange(
                    "streak_bonus_multiplier",
                    parseFloat(e.target.value)
                  )
                }
                className="flex-1"
              />
              <span className="w-16 text-center font-medium">
                ×{battleSettings.streak_bonus_multiplier.toFixed(1)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Multiplier for consecutive correct answers (starts after 3
              correct)
            </p>
          </div>
        </div>
      </div>

      {/* Platform Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Globe className="h-5 w-5 text-gray-500 mr-2" />
            <h2 className="text-lg font-semibold text-gray-800">
              Platform Settings
            </h2>
          </div>
          <button
            onClick={savePlatformSettings}
            disabled={saving}
            className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            Save Platform Settings
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Maintenance Mode
              </label>
              <p className="text-xs text-gray-500">
                Disable battles and hide platform from users
              </p>
            </div>
            <button
              onClick={() =>
                handlePlatformChange(
                  "maintenance_mode",
                  !platformSettings.maintenance_mode
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${platformSettings.maintenance_mode ? "bg-red-600" : "bg-gray-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${platformSettings.maintenance_mode ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Allow New Registrations
              </label>
              <p className="text-xs text-gray-500">
                Allow new users to create accounts
              </p>
            </div>
            <button
              onClick={() =>
                handlePlatformChange(
                  "allow_new_registrations",
                  !platformSettings.allow_new_registrations
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${platformSettings.allow_new_registrations ? "bg-green-600" : "bg-gray-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${platformSettings.allow_new_registrations ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Require Email Verification
              </label>
              <p className="text-xs text-gray-500">
                Users must verify email before battling
              </p>
            </div>
            <button
              onClick={() =>
                handlePlatformChange(
                  "require_email_verification",
                  !platformSettings.require_email_verification
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${platformSettings.require_email_verification ? "bg-blue-600" : "bg-gray-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${platformSettings.require_email_verification ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <Bell className="h-5 w-5 text-gray-500 mr-2" />
          <h2 className="text-lg font-semibold text-gray-800">
            Notification Settings
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Email Notifications
              </label>
              <p className="text-xs text-gray-500">
                Send email updates to users
              </p>
            </div>
            <button
              onClick={() =>
                handlePlatformChange(
                  "email_notifications",
                  !platformSettings.email_notifications
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${platformSettings.email_notifications ? "bg-blue-600" : "bg-gray-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${platformSettings.email_notifications ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Battle Reminders
              </label>
              <p className="text-xs text-gray-500">
                Remind users about ongoing battles
              </p>
            </div>
            <button
              onClick={() =>
                handlePlatformChange(
                  "battle_reminders",
                  !platformSettings.battle_reminders
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${platformSettings.battle_reminders ? "bg-blue-600" : "bg-gray-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${platformSettings.battle_reminders ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Leaderboard Updates
              </label>
              <p className="text-xs text-gray-500">
                Notify users about ranking changes
              </p>
            </div>
            <button
              onClick={() =>
                handlePlatformChange(
                  "leaderboard_updates",
                  !platformSettings.leaderboard_updates
                )
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${platformSettings.leaderboard_updates ? "bg-blue-600" : "bg-gray-300"}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${platformSettings.leaderboard_updates ? "translate-x-6" : "translate-x-1"}`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-lg border border-red-200 p-6">
        <div className="flex items-center mb-6">
          <Shield className="h-5 w-5 text-red-500 mr-2" />
          <h2 className="text-lg font-semibold text-red-800">Danger Zone</h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-red-700">
                Reset All User Ratings
              </label>
              <p className="text-xs text-red-500">
                Set all user ratings back to starting value (1500)
              </p>
            </div>
            <button
              className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50"
              onClick={async () => {
                if (
                  confirm(
                    "Are you sure? This will reset ALL user ratings to 1500."
                  )
                ) {
                  // Implement rating reset
                  alert("Feature coming soon!");
                }
              }}
            >
              Reset Ratings
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-red-700">
                Clear Battle History
              </label>
              <p className="text-xs text-red-500">
                Delete all past battle records (irreversible)
              </p>
            </div>
            <button
              className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50"
              onClick={async () => {
                if (
                  confirm(
                    "Are you sure? This will delete ALL battle history permanently."
                  )
                ) {
                  // Implement history clear
                  alert("Feature coming soon!");
                }
              }}
            >
              Clear History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
