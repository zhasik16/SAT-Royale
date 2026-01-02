"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  SettingsService,
  type BattleSettings,
  type PlatformSettings,
} from "@/lib/services/settingsService";

interface SettingsContextType {
  battleSettings: BattleSettings | null;
  platformSettings: PlatformSettings | null;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [battleSettings, setBattleSettings] = useState<BattleSettings | null>(
    null
  );
  const [platformSettings, setPlatformSettings] =
    useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const result = await SettingsService.getAllSettings();
      if (result.success && result.data) {
        setBattleSettings(result.data.battle);
        setPlatformSettings(result.data.platform);
      }
    } catch (error) {
      console.error("Error loading settings:", error);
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

  return (
    <SettingsContext.Provider
      value={{
        battleSettings,
        platformSettings,
        loading,
        refreshSettings: loadSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
