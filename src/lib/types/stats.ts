export interface QuestionStats {
  total: number;
  active: number;
  inactive: number;
  byType: {
    math: number;
    verbal: number;
    reading: number;
  };
  byCategory: Record<string, number>;
  byDifficulty: Record<number, number>;
}

export interface BattleActivity {
  day: string;
  battles: number;
  avgScore: number;
}

export interface QuestionPerformance {
  id: string;
  category: string;
  difficulty: number;
  attempts: number;
  correct: number;
  rate: string;
}

export interface UserGrowth {
  day: string;
  count: number;
}

export interface Insights {
  whatsWorking: string[];
  opportunities: string[];
  recommendations: string[];
}

export interface OverviewStats {
  totalUsers: number;
  totalBattles: number;
  totalQuestions: number;
  avgBattleDuration: string;
  avgQuestionsPerBattle: number;
  dailyActiveUsers: number;
  retentionRate: string;
  avgBattlesPerDay?: number; // Added this
}

export interface PlatformStats {
  overview: OverviewStats;
  battleActivity: BattleActivity[];
  questionPerformance: QuestionPerformance[];
  userGrowth: UserGrowth[];
  peakConcurrentUsers: number;
  peakTime: string;
  insights: Insights;
}

export interface Timeframe {
  startDate: string;
  endDate: string;
  range: string;
}

export interface ApiResponse {
  success: boolean;
  data: PlatformStats;
  timeframe?: Timeframe;
  error?: string;
}