"use client";

import { useEffect, useState } from "react";
import { QuestionService } from "@/lib/services/questionService";
import {
  BarChart3,
  Users,
  Trophy,
  TrendingUp,
  FileQuestion,
  Clock,
  Activity,
  Plus,
  EyeOff,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

// Type for our stats data
interface QuestionStats {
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

export default function AdminDashboard() {
  const [stats, setStats] = useState<QuestionStats>({
    total: 0,
    active: 0,
    inactive: 0,
    byType: {
      math: 0,
      verbal: 0,
      reading: 0,
    },
    byCategory: {},
    byDifficulty: {},
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setError(null);
      const result = await QuestionService.getQuestionStats();

      if (result.success && result.data) {
        // Ensure all required fields exist
        const statsData = result.data;
        setStats({
          total: statsData.total || 0,
          active: statsData.active || 0,
          inactive: statsData.inactive || 0,
          byType: {
            math: statsData.byType?.math || 0,
            verbal: statsData.byType?.verbal || 0,
            reading: statsData.byType?.reading || 0,
          },
          byCategory: statsData.byCategory || {},
          byDifficulty: statsData.byDifficulty || {},
        });
      } else {
        throw new Error(result.error || "Failed to load statistics");
      }
    } catch (error: any) {
      console.error("Error loading stats:", error);
      setError(error.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    icon,
    title,
    value,
    color,
    link,
  }: {
    icon: React.ReactNode;
    title: string;
    value: number | string;
    color: string;
    link?: string;
  }) => {
    const content = (
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
          <span className="text-2xl font-bold text-gray-800">{value}</span>
        </div>
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
      </div>
    );

    if (link) {
      return (
        <Link href={link} className="block">
          {content}
        </Link>
      );
    }

    return content;
  };

  // Helper function to safely map over object entries
  const safeObjectEntries = <T extends object>(
    obj: T | undefined | null
  ): [string, any][] => {
    if (!obj) return [];
    return Object.entries(obj);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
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
            Failed to Load Dashboard
          </h2>
          <p className="text-gray-600 mt-2">{error}</p>
          <button
            onClick={loadStats}
            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Calculate category count safely
  const categoryCount = Object.keys(stats.byCategory || {}).length;

  // Calculate question type count safely
  const typeCount = Object.keys(stats.byType || {}).filter(
    (key) => stats.byType[key as keyof typeof stats.byType] > 0
  ).length;

  // Safe mapping for question types
  const questionTypes = safeObjectEntries(stats.byType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your SAT Royale platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<FileQuestion className="h-6 w-6 text-blue-600" />}
          title="Total Questions"
          value={stats.total}
          color="bg-blue-50"
          link="/admin/questions"
        />
        <StatCard
          icon={<Activity className="h-6 w-6 text-green-600" />}
          title="Active Questions"
          value={stats.active}
          color="bg-green-50"
          link="/admin/questions?is_active=true"
        />
        <StatCard
          icon={<EyeOff className="h-6 w-6 text-gray-600" />}
          title="Inactive Questions"
          value={stats.inactive}
          color="bg-gray-50"
          link="/admin/questions?is_active=false"
        />
        <StatCard
          icon={<BarChart3 className="h-6 w-6 text-purple-600" />}
          title="Categories"
          value={categoryCount}
          color="bg-purple-50"
          link="/admin/questions"
        />
      </div>

      {/* Second Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Trophy className="h-6 w-6 text-orange-600" />}
          title="Question Types"
          value={typeCount}
          color="bg-orange-50"
          link="/admin/questions"
        />
        <StatCard
          icon={<TrendingUp className="h-6 w-6 text-teal-600" />}
          title="Difficulty Levels"
          value={Object.keys(stats.byDifficulty || {}).length}
          color="bg-teal-50"
          link="/admin/questions"
        />
        <StatCard
          icon={<Users className="h-6 w-6 text-indigo-600" />}
          title="Math Questions"
          value={stats.byType?.math || 0}
          color="bg-indigo-50"
          link="/admin/questions?type=math"
        />
        <StatCard
          icon={<Clock className="h-6 w-6 text-pink-600" />}
          title="Verbal Questions"
          value={stats.byType?.verbal || 0}
          color="bg-pink-50"
          link="/admin/questions?type=verbal"
        />
      </div>

      {/* Charts and Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Question Types Chart */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Questions by Type
          </h2>
          <div className="space-y-4">
            {questionTypes.map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-gray-700 capitalize">{type}</span>
                <div className="flex items-center">
                  <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        type === "math"
                          ? "bg-blue-500"
                          : type === "verbal"
                            ? "bg-green-500"
                            : "bg-purple-500"
                      }`}
                      style={{
                        width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="ml-4 font-medium text-gray-800">
                    {count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Difficulty Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Difficulty Distribution
          </h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((diff) => {
              const count = stats.byDifficulty?.[diff] || 0;
              const percentage =
                stats.total > 0 ? (count / stats.total) * 100 : 0;

              return (
                <div key={diff} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="w-24 text-gray-700">
                      Level {diff} ({difficultyLabel(diff)})
                    </span>
                    <div className="w-40 h-2 bg-gray-200 rounded-full overflow-hidden ml-4">
                      <div
                        className={`h-full ${
                          diff <= 2
                            ? "bg-green-500"
                            : diff <= 3
                              ? "bg-yellow-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-medium text-gray-800">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Distribution (if we have categories) */}
      {Object.keys(stats.byCategory || {}).length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Top Categories
          </h2>
          <div className="space-y-3">
            {safeObjectEntries(stats.byCategory)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 5)
              .map(([category, count]) => (
                <div
                  key={category}
                  className="flex items-center justify-between"
                >
                  <span className="text-gray-700 truncate mr-4">
                    {category}
                  </span>
                  <div className="flex items-center flex-1 max-w-md">
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cyan-500"
                        style={{
                          width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="ml-4 font-medium text-gray-800 min-w-12 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/questions/new"
            className="flex items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors group"
          >
            <Plus className="h-5 w-5 mr-2 text-blue-600 group-hover:text-blue-800" />
            <span className="text-gray-700 group-hover:text-gray-900">
              Add New Question
            </span>
          </Link>
          <Link
            href="/admin/questions?is_active=false"
            className="flex items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors group"
          >
            <EyeOff className="h-5 w-5 mr-2 text-gray-600 group-hover:text-gray-800" />
            <span className="text-gray-700 group-hover:text-gray-900">
              Review Inactive Questions
            </span>
          </Link>
          <Link
            href="/admin/questions?format=image"
            className="flex items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors group"
          >
            <ImageIcon className="h-5 w-5 mr-2 text-purple-600 group-hover:text-purple-800" />
            <span className="text-gray-700 group-hover:text-gray-900">
              Manage Image Questions
            </span>
          </Link>
        </div>
      </div>

      {/* Recent Activity or Tips */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-blue-500 mr-2 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-medium text-blue-800">Dashboard Tips</h3>
            <ul className="text-sm text-blue-700 mt-2 space-y-1 list-disc pl-5">
              <li>
                Keep your question bank balanced across all difficulty levels
              </li>
              <li>Regularly review inactive questions for potential updates</li>
              <li>Use tags to make filtering easier for battle generation</li>
              <li>
                Check category distribution to ensure comprehensive coverage
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function for difficulty labels
function difficultyLabel(level: number): string {
  switch (level) {
    case 1:
      return "Very Easy";
    case 2:
      return "Easy";
    case 3:
      return "Medium";
    case 4:
      return "Hard";
    case 5:
      return "Very Hard";
    default:
      return "Unknown";
  }
}
