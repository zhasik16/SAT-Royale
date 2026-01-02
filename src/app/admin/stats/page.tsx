"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  Target,
  Clock,
  Trophy,
  Calendar,
  Download,
} from "lucide-react";

export default function StatsPage() {
  const [timeRange, setTimeRange] = useState("7d");
  const [loading, setLoading] = useState(false);

  // Mock data - replace with real API
  const stats = {
    totalBattles: 1247,
    avgBattleDuration: "2:45",
    avgQuestionsPerBattle: 8.3,
    totalUsers: 328,
    dailyActiveUsers: 87,
    retentionRate: "68%",
  };

  const battleData = [
    { day: "Mon", battles: 45, avgScore: 78 },
    { day: "Tue", battles: 52, avgScore: 82 },
    { day: "Wed", battles: 48, avgScore: 79 },
    { day: "Thu", battles: 61, avgScore: 85 },
    { day: "Fri", battles: 73, avgScore: 88 },
    { day: "Sat", battles: 89, avgScore: 92 },
    { day: "Sun", battles: 65, avgScore: 84 },
  ];

  const questionPerformance = [
    {
      id: "Q1",
      category: "Algebra",
      difficulty: 3,
      attempts: 124,
      correct: 89,
      rate: "72%",
    },
    {
      id: "Q2",
      category: "Geometry",
      difficulty: 4,
      attempts: 98,
      correct: 54,
      rate: "55%",
    },
    {
      id: "Q3",
      category: "Vocabulary",
      difficulty: 2,
      attempts: 156,
      correct: 132,
      rate: "85%",
    },
    {
      id: "Q4",
      category: "Reading",
      difficulty: 5,
      attempts: 87,
      correct: 42,
      rate: "48%",
    },
    {
      id: "Q5",
      category: "Algebra",
      difficulty: 3,
      attempts: 112,
      correct: 78,
      rate: "70%",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Platform Analytics
          </h1>
          <p className="text-gray-600 mt-2">
            Detailed statistics and performance metrics
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download size={18} className="mr-2" />
            Export Data
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-50">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-800">
                {stats.totalBattles}
              </span>
              <div className="text-sm text-green-600 flex items-center">
                <TrendingUp size={14} className="mr-1" />
                +12% from last week
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Total Battles</h3>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-800">
                {stats.dailyActiveUsers}
              </span>
              <div className="text-sm text-gray-500">
                out of {stats.totalUsers} total
              </div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600">
            Daily Active Users
          </h3>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-purple-50">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-gray-800">
                {stats.retentionRate}
              </span>
              <div className="text-sm text-green-600">+5% improvement</div>
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600">7-Day Retention</h3>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Battle Activity */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Battle Activity (Last 7 Days)
          </h2>
          <div className="space-y-4">
            {battleData.map((day) => (
              <div key={day.day} className="flex items-center justify-between">
                <span className="text-gray-700 w-12">{day.day}</span>
                <div className="flex-1 mx-4">
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500"
                      style={{ width: `${(day.battles / 100) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-medium text-gray-800">
                    {day.battles} battles
                  </span>
                  <div className="text-xs text-gray-500">
                    Avg score: {day.avgScore}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Question Performance */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Question Performance
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 text-sm font-medium text-gray-700">
                    Question
                  </th>
                  <th className="text-left py-2 text-sm font-medium text-gray-700">
                    Category
                  </th>
                  <th className="text-left py-2 text-sm font-medium text-gray-700">
                    Difficulty
                  </th>
                  <th className="text-left py-2 text-sm font-medium text-gray-700">
                    Success Rate
                  </th>
                </tr>
              </thead>
              <tbody>
                {questionPerformance.map((q) => (
                  <tr key={q.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 text-sm text-gray-900">{q.id}</td>
                    <td className="py-3 text-sm text-gray-900">{q.category}</td>
                    <td className="py-3">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full mx-0.5 ${i < q.difficulty ? "bg-blue-500" : "bg-gray-300"}`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden mr-2">
                          <div
                            className={`h-full ${parseInt(q.rate) > 70 ? "bg-green-500" : parseInt(q.rate) > 50 ? "bg-yellow-500" : "bg-red-500"}`}
                            style={{ width: q.rate }}
                          />
                        </div>
                        <span
                          className={`text-sm font-medium ${
                            parseInt(q.rate) > 70
                              ? "text-green-700"
                              : parseInt(q.rate) > 50
                                ? "text-yellow-700"
                                : "text-red-700"
                          }`}
                        >
                          {q.rate}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <Clock className="h-5 w-5 text-gray-500 mr-2" />
            <h3 className="text-sm font-medium text-gray-800">
              Average Battle Duration
            </h3>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {stats.avgBattleDuration}
          </p>
          <p className="text-sm text-gray-600 mt-1">Per battle</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <Target className="h-5 w-5 text-gray-500 mr-2" />
            <h3 className="text-sm font-medium text-gray-800">
              Questions Per Battle
            </h3>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {stats.avgQuestionsPerBattle}
          </p>
          <p className="text-sm text-gray-600 mt-1">On average</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center mb-4">
            <Trophy className="h-5 w-5 text-gray-500 mr-2" />
            <h3 className="text-sm font-medium text-gray-800">
              Peak Concurrent Users
            </h3>
          </div>
          <p className="text-2xl font-bold text-gray-800">142</p>
          <p className="text-sm text-gray-600 mt-1">Yesterday at 8:00 PM</p>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <h3 className="font-medium text-blue-800 mb-3">Platform Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-blue-700 mb-2">
              👍 What's Working
            </h4>
            <ul className="text-sm text-blue-600 space-y-1 list-disc pl-5">
              <li>Vocabulary questions have highest success rates (85%)</li>
              <li>Peak activity on Saturdays (+22% more battles)</li>
              <li>User retention improved by 5% this month</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-red-700 mb-2">
              📈 Opportunities
            </h4>
            <ul className="text-sm text-red-600 space-y-1 list-disc pl-5">
              <li>
                Reading comprehension questions need improvement (48% success)
              </li>
              <li>User drop-off after 3 battles on average</li>
              <li>Low engagement during weekday mornings</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
