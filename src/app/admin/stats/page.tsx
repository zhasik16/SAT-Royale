"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Clock,
  Trophy,
  Download,
  RefreshCw,
  AlertCircle,
  BarChart,
} from "lucide-react";

interface BattleActivity {
  day: string;
  battles: number;
  avgScore: number;
}

interface QuestionPerformance {
  id: string;
  category: string;
  difficulty: number;
  attempts: number;
  correct: number;
  rate: string;
}

interface UserGrowth {
  day: string;
  count: number;
}

interface Insights {
  whatsWorking: string[];
  opportunities: string[];
  recommendations: string[];
}

interface OverviewStats {
  totalUsers: number;
  totalBattles: number;
  totalQuestions: number;
  avgBattleDuration: string;
  avgQuestionsPerBattle: number;
  dailyActiveUsers: number;
  retentionRate: string;
}

interface StatsData {
  overview: OverviewStats;
  battleActivity: BattleActivity[];
  questionPerformance: QuestionPerformance[];
  userGrowth: UserGrowth[];
  peakConcurrentUsers: number;
  peakTime: string;
  insights: Insights;
}

interface Timeframe {
  startDate: string;
  endDate: string;
  range: string;
}

export default function StatsPage() {
  const [timeRange, setTimeRange] = useState("7d");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [timeframe, setTimeframe] = useState<Timeframe | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/stats?timeRange=${timeRange}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to fetch statistics");
      }

      setStats(data.data);
      setTimeframe(data.timeframe);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error("Error fetching stats:", err);
      setError(err.message || "Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [timeRange]);

  const handleRefresh = () => {
    fetchStats();
  };

  const handleExport = () => {
    if (!stats) return;

    // Create CSV content
    const csvContent = createCSV(stats, timeframe);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `sat-royale-stats-${timeRange}-${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  // Calculate average battles per day
  const calculateAvgBattlesPerDay = (battleActivity: BattleActivity[]) => {
    if (!battleActivity || battleActivity.length === 0) return 0;
    const totalBattles = battleActivity.reduce(
      (sum, day) => sum + day.battles,
      0
    );
    return Math.round(totalBattles / battleActivity.length);
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading platform statistics...</p>
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
          <p className="mt-4 text-red-600">{error}</p>
          <button
            onClick={fetchStats}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const avgBattlesPerDay = calculateAvgBattlesPerDay(stats.battleActivity);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Platform Analytics
          </h1>
          <p className="text-gray-600 mt-1">
            Real-time statistics and performance metrics
            {lastUpdated && (
              <span className="text-sm text-gray-500 ml-2">
                • Updated:{" "}
                {lastUpdated.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </p>
          {timeframe && (
            <p className="text-sm text-gray-500 mt-1">
              Showing data from{" "}
              {new Date(timeframe.startDate).toLocaleDateString()} to{" "}
              {new Date(timeframe.endDate).toLocaleDateString()}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
              title="Refresh data"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <button
              onClick={handleExport}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Download size={18} className="mr-2" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-50">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="text-right">
              <div className="text-sm text-green-600 flex items-center justify-end">
                <TrendingUp size={14} className="mr-1" />
                +8% growth
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">
            Total Users
          </h3>
          <p className="text-2xl font-bold text-gray-800">
            {formatNumber(stats.overview.totalUsers)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {stats.overview.dailyActiveUsers} active today
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-purple-50">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <div className="text-right">
              <div className="text-sm text-green-600 flex items-center justify-end">
                <TrendingUp size={14} className="mr-1" />
                +12% this week
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">
            Total Battles
          </h3>
          <p className="text-2xl font-bold text-gray-800">
            {formatNumber(stats.overview.totalBattles)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {avgBattlesPerDay} avg/day
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Target className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-right">
              <div className="text-sm text-green-600 flex items-center justify-end">
                <TrendingUp size={14} className="mr-1" />
                +5% improvement
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">
            Retention Rate
          </h3>
          <p className="text-2xl font-bold text-gray-800">
            {stats.overview.retentionRate}
          </p>
          <p className="text-sm text-gray-500 mt-1">7-day user retention</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-orange-50">
              <Trophy className="h-6 w-6 text-orange-600" />
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Peak</div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">
            Concurrent Users
          </h3>
          <p className="text-2xl font-bold text-gray-800">
            {stats.peakConcurrentUsers}
          </p>
          <p className="text-sm text-gray-500 mt-1">at {stats.peakTime}</p>
        </div>
      </div>

      {/* Battle Activity Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            Battle Activity
          </h2>
          <div className="text-sm text-gray-500">
            Last{" "}
            {timeRange === "24h"
              ? "24 hours"
              : timeRange === "7d"
                ? "7 days"
                : timeRange === "30d"
                  ? "30 days"
                  : "90 days"}
          </div>
        </div>
        <div className="space-y-4">
          {stats.battleActivity.map((day) => {
            const maxBattles = Math.max(
              ...stats.battleActivity.map((d) => d.battles)
            );
            const percentage =
              maxBattles > 0 ? (day.battles / maxBattles) * 100 : 0;

            return (
              <div key={day.day} className="flex items-center">
                <div className="w-12 text-sm font-medium text-gray-700">
                  {day.day}
                </div>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div
                      className="bg-linear-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
                <div className="w-24 text-right">
                  <div className="font-semibold text-gray-800">
                    {day.battles} battles
                  </div>
                  <div className="text-xs text-gray-500">
                    Avg: {day.avgScore} pts
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Question Performance Table */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-6">
          Question Performance
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Question
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Difficulty
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Attempts
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Success Rate
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {stats.questionPerformance.map((q) => {
                const successRate = parseInt(q.rate);
                let colorClass = "text-red-700";

                if (successRate >= 70) {
                  colorClass = "text-green-700";
                } else if (successRate >= 50) {
                  colorClass = "text-yellow-700";
                }

                return (
                  <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {q.id}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{q.category}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full mx-0.5 ${i < q.difficulty ? "bg-blue-500" : "bg-gray-300"}`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{q.attempts}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden mr-3">
                          <div
                            className={`h-full ${successRate >= 70 ? "bg-green-500" : successRate >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                            style={{ width: `${successRate}%` }}
                          />
                        </div>
                        <span className={`text-sm font-semibold ${colorClass}`}>
                          {q.rate}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-lg bg-blue-50 mr-3">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <h3 className="text-sm font-medium text-gray-800">
              Avg Battle Duration
            </h3>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {stats.overview.avgBattleDuration}
          </p>
          <p className="text-sm text-gray-600 mt-1">minutes per battle</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-lg bg-purple-50 mr-3">
              <BarChart className="h-5 w-5 text-purple-600" />
            </div>
            <h3 className="text-sm font-medium text-gray-800">
              Questions Per Battle
            </h3>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {stats.overview.avgQuestionsPerBattle.toFixed(1)}
          </p>
          <p className="text-sm text-gray-600 mt-1">on average</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-lg bg-green-50 mr-3">
              <Target className="h-5 w-5 text-green-600" />
            </div>
            <h3 className="text-sm font-medium text-gray-800">
              Total Questions
            </h3>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {formatNumber(stats.overview.totalQuestions)}
          </p>
          <p className="text-sm text-gray-600 mt-1">in database</p>
        </div>
      </div>

      {/* Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* What's Working */}
        <div className="bg-linear-to-br from-green-50 to-green-100 rounded-xl border border-green-200 p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-lg bg-green-100 mr-3">
              <TrendingUp className="h-5 w-5 text-green-700" />
            </div>
            <h3 className="text-lg font-semibold text-green-800">
              What's Working
            </h3>
          </div>
          <ul className="space-y-3">
            {stats.insights.whatsWorking.map((insight, index) => (
              <li key={index} className="flex items-start">
                <div className="shrink-0 mt-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                </div>
                <p className="ml-3 text-sm text-green-700">{insight}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Opportunities */}
        <div className="bg-linear-to-br from-yellow-50 to-yellow-100 rounded-xl border border-yellow-200 p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-lg bg-yellow-100 mr-3">
              <Target className="h-5 w-5 text-yellow-700" />
            </div>
            <h3 className="text-lg font-semibold text-yellow-800">
              Opportunities
            </h3>
          </div>
          <ul className="space-y-3">
            {stats.insights.opportunities.map((insight, index) => (
              <li key={index} className="flex items-start">
                <div className="shrink-0 mt-1">
                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                </div>
                <p className="ml-3 text-sm text-yellow-700">{insight}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Recommendations */}
        <div className="bg-linear-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 p-6 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-2 rounded-lg bg-blue-100 mr-3">
              <BarChart3 className="h-5 w-5 text-blue-700" />
            </div>
            <h3 className="text-lg font-semibold text-blue-800">
              Recommendations
            </h3>
          </div>
          <ul className="space-y-3">
            {stats.insights.recommendations.map((insight, index) => (
              <li key={index} className="flex items-start">
                <div className="shrink-0 mt-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                </div>
                <p className="ml-3 text-sm text-blue-700">{insight}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center text-sm text-gray-500 pt-4">
        <p>
          Data updates in real-time. Last complete data sync:{" "}
          {lastUpdated ? lastUpdated.toLocaleString() : "Loading..."}
        </p>
        <p className="mt-1">
          Need more detailed analytics? Contact support for custom reports.
        </p>
      </div>
    </div>
  );
}

// Helper function to create CSV
function createCSV(stats: StatsData, timeframe: Timeframe | null): string {
  const headers = [
    "SAT Royale Platform Statistics",
    `Timeframe: ${timeframe?.range || "Custom"}`,
    `From: ${timeframe?.startDate || "N/A"}`,
    `To: ${timeframe?.endDate || "N/A"}`,
    "Generated: " + new Date().toISOString(),
    "",
    "OVERVIEW METRICS",
    "Metric,Value",
    `Total Users,${stats.overview.totalUsers}`,
    `Total Battles,${stats.overview.totalBattles}`,
    `Total Questions,${stats.overview.totalQuestions}`,
    `Average Battle Duration,${stats.overview.avgBattleDuration}`,
    `Average Questions Per Battle,${stats.overview.avgQuestionsPerBattle}`,
    `Daily Active Users,${stats.overview.dailyActiveUsers}`,
    `Retention Rate,${stats.overview.retentionRate}`,
    `Peak Concurrent Users,${stats.peakConcurrentUsers}`,
    `Peak Time,${stats.peakTime}`,
    "",
    "BATTLE ACTIVITY",
    "Day,Battles,Average Score",
  ];

  const battleRows = stats.battleActivity.map(
    (day) => `${day.day},${day.battles},${day.avgScore}`
  );

  const questionHeaders = [
    "",
    "QUESTION PERFORMANCE",
    "Question ID,Category,Difficulty,Attempts,Correct Answers,Success Rate",
  ];

  const questionRows = stats.questionPerformance.map(
    (q) =>
      `${q.id},${q.category},${q.difficulty},${q.attempts},${q.correct},${q.rate}`
  );

  const insightsHeaders = ["", "INSIGHTS", "Category,Insight"];

  const insightsRows = [
    ...stats.insights.whatsWorking.map((i) => `What's Working,${i}`),
    ...stats.insights.opportunities.map((i) => `Opportunities,${i}`),
    ...stats.insights.recommendations.map((i) => `Recommendations,${i}`),
  ];

  return [
    ...headers,
    ...battleRows,
    ...questionHeaders,
    ...questionRows,
    ...insightsHeaders,
    ...insightsRows,
  ].join("\n");
}
