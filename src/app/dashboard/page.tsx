"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import {
  Trophy,
  Target,
  TrendingUp,
  BarChart3,
  Clock,
  Award,
  Users,
  Zap,
  Sword,
  ArrowRight,
  Flame,
} from "lucide-react";
import Link from "next/link";
import { getUserStats, syncClerkUserToDatabase } from "../../lib/auth/syncUser";

interface UserStats {
  id?: string;
  clerk_id: string;
  email: string;
  username: string;
  avatar_url?: string;
  rating: number;
  wins: number;
  losses: number;
  streak: number;
  created_at?: string;
  updated_at?: string;
}

interface BattleHistory {
  id: string;
  opponent: string;
  result: "Win" | "Loss";
  score: string;
  date: string;
}

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [battleHistory, setBattleHistory] = useState<BattleHistory[]>([
    {
      id: "1",
      opponent: "Math_Wizard",
      result: "Win",
      score: "850-720",
      date: "2 hours ago",
    },
    {
      id: "2",
      opponent: "Grammar_Guru",
      result: "Loss",
      score: "680-710",
      date: "Yesterday",
    },
    {
      id: "3",
      opponent: "Algebra_Ace",
      result: "Win",
      score: "920-680",
      date: "2 days ago",
    },
  ]);

  // Sync user to database and load stats
  useEffect(() => {
    async function loadUserData() {
      if (user && isLoaded) {
        try {
          // Sync Clerk user to database
          await syncClerkUserToDatabase(
            user.id,
            user.primaryEmailAddress?.emailAddress || "",
            user.username || user.firstName || "SAT_Player",
            user.imageUrl
          );

          // Load user stats from database
          const result = await getUserStats(user.id);
          if (result.success && result.data) {
            setStats(result.data);
          } else {
            // Fallback to mock stats if database query fails
            setStats({
              clerk_id: user.id,
              email: user.primaryEmailAddress?.emailAddress || "",
              username: user.username || user.firstName || "SAT_Player",
              avatar_url: user.imageUrl,
              rating: 1450,
              wins: 42,
              losses: 18,
              streak: 5,
            });
          }
        } catch (error) {
          console.error("Error loading user data:", error);
          // Fallback to mock stats
          setStats({
            clerk_id: user.id,
            email: user.primaryEmailAddress?.emailAddress || "",
            username: user.username || user.firstName || "SAT_Player",
            avatar_url: user.imageUrl,
            rating: 1450,
            wins: 42,
            losses: 18,
            streak: 5,
          });
        }
      }
      setLoading(false);
    }

    loadUserData();
  }, [user, isLoaded]);

  // Dashboard stats based on user data
  const dashboardStats = [
    {
      label: "Current Rating",
      value: stats?.rating.toString() || "1450",
      change: "+25",
      icon: Trophy,
      color: "text-yellow-500",
    },
    {
      label: "Win Rate",
      value: stats
        ? `${Math.round((stats.wins / (stats.wins + stats.losses || 1)) * 100)}%`
        : "68%",
      change: "+3%",
      icon: Target,
      color: "text-green-500",
    },
    {
      label: "Streak",
      value: stats?.streak.toString() || "5",
      change: "+2",
      icon: TrendingUp,
      color: "text-orange-500",
    },
    {
      label: "Global Rank",
      value: "#42",
      change: "↑8",
      icon: BarChart3,
      color: "text-blue-500",
    },
  ];

  const weeklyGoals = {
    completed: 3,
    total: 5,
    description: "Complete 5 battles this week",
  };

  const focusAreas = [
    { name: "Advanced Math", percentage: 62, color: "bg-orange-500" },
    { name: "Reading Comprehension", percentage: 78, color: "bg-blue-500" },
    { name: "Grammar", percentage: 85, color: "bg-green-500" },
  ];

  // Show loading state
  if (!isLoaded || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Show auth required if no user (shouldn't happen with middleware but just in case)
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <div className="inline-block p-4 bg-linear-to-br from-blue-100 to-purple-100 rounded-2xl mb-6">
          <Sword className="h-16 w-16 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold mb-4">Authentication Required</h1>
        <p className="text-gray-600 mb-8">
          Please sign in to access your dashboard.
        </p>
        <Link
          href="/sign-in"
          className="btn-primary inline-flex items-center px-6 py-3"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back,{" "}
              <span className="text-blue-600">
                {user.firstName || user.username || "SAT Warrior"}!
              </span>
            </h1>
            <p className="text-gray-600">
              {stats?.wins
                ? `You've won ${stats.wins} battles so far!`
                : "Ready for your first battle?"}
            </p>
          </div>
          {stats && (
            <div className="hidden md:flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-lg">
              <div className="text-right">
                <div className="text-sm text-gray-500">Current Streak</div>
                <div className="flex items-center">
                  <Flame
                    className={`h-4 w-4 mr-2 ${
                      stats.streak >= 10
                        ? "text-red-500"
                        : stats.streak >= 5
                          ? "text-orange-500"
                          : "text-yellow-500"
                    }`}
                  />
                  <span className="text-xl font-bold">{stats.streak}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link
          href="/battle"
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-blue-100 rounded-lg inline-block mb-3 group-hover:scale-110 transition-transform">
            <Sword className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="font-bold">Quick Battle</h3>
          <p className="text-sm text-gray-500">Start a match now</p>
        </Link>

        <Link
          href="/leaderboard"
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-purple-100 rounded-lg inline-block mb-3 group-hover:scale-110 transition-transform">
            <Trophy className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="font-bold">Leaderboard</h3>
          <p className="text-sm text-gray-500">Check your rank</p>
        </Link>

        <Link
          href="/practice"
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-green-100 rounded-lg inline-block mb-3 group-hover:scale-110 transition-transform">
            <Target className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="font-bold">Practice</h3>
          <p className="text-sm text-gray-500">Target weak areas</p>
        </Link>

        <Link
          href="/achievements"
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-orange-100 rounded-lg inline-block mb-3 group-hover:scale-110 transition-transform">
            <Award className="h-6 w-6 text-orange-600" />
          </div>
          <h3 className="font-bold">Achievements</h3>
          <p className="text-sm text-gray-500">8/15 unlocked</p>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {dashboardStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="battle-card">
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`p-2 rounded-lg ${stat.color.replace(
                    "text",
                    "bg"
                  )} bg-opacity-20`}
                >
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <span className="text-sm font-bold text-green-600">
                  {stat.change}
                </span>
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Recent Battles */}
        <div className="lg:col-span-2">
          <div className="battle-card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Recent Battles</h2>
              <Link
                href="/battle/history"
                className="text-blue-600 hover:underline text-sm"
              >
                View All
              </Link>
            </div>

            <div className="space-y-4">
              {battleHistory.map((battle) => (
                <div
                  key={battle.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 ${
                        battle.result === "Win"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {battle.result === "Win" ? "W" : "L"}
                    </div>
                    <div>
                      <div className="font-bold">vs {battle.opponent}</div>
                      <div className="text-sm text-gray-500">{battle.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{battle.score}</div>
                    <div
                      className={`text-sm font-bold ${
                        battle.result === "Win"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {battle.result}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {battleHistory.length === 0 && (
              <div className="text-center py-12">
                <Sword className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">No Battles Yet</h3>
                <p className="text-gray-600 mb-6">
                  Start your first battle to see your history here!
                </p>
                <Link
                  href="/battle"
                  className="btn-primary inline-flex items-center px-6 py-3"
                >
                  <Sword className="mr-2 h-4 w-4" />
                  Start Your First Battle
                </Link>
              </div>
            )}

            <div className="mt-6 pt-6 border-t">
              <Link
                href="/battle"
                className="btn-primary w-full text-center py-3"
              >
                <Sword className="inline-block h-4 w-4 mr-2" />
                Start New Battle
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Progress & Goals */}
        <div className="space-y-6">
          {/* Weekly Goal */}
          <div className="battle-card">
            <h3 className="font-bold mb-4 flex items-center">
              <Target className="h-4 w-4 mr-2 text-blue-500" />
              Weekly Goal
            </h3>
            <div className="mb-2 flex justify-between text-sm">
              <span>{weeklyGoals.description}</span>
              <span className="font-bold">
                {weeklyGoals.completed}/{weeklyGoals.total}
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-green-500 transition-all duration-500"
                style={{
                  width: `${
                    (weeklyGoals.completed / weeklyGoals.total) * 100
                  }%`,
                }}
              ></div>
            </div>
            {weeklyGoals.completed < weeklyGoals.total ? (
              <p className="text-sm text-gray-600">
                Complete{" "}
                <span className="font-bold text-green-600">
                  {weeklyGoals.total - weeklyGoals.completed} more
                </span>{" "}
                battles for bonus XP
              </p>
            ) : (
              <p className="text-sm text-green-600 font-bold">
                🎉 Goal completed! Bonus XP awarded.
              </p>
            )}
          </div>

          {/* Focus Areas */}
          <div className="battle-card">
            <h3 className="font-bold mb-4 flex items-center">
              <Zap className="h-4 w-4 mr-2 text-orange-500" />
              Focus Areas
            </h3>
            <div className="space-y-4">
              {focusAreas.map((area, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1 text-sm">
                    <span>{area.name}</span>
                    <span className="font-bold">{area.percentage}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${area.color} transition-all duration-500`}
                      style={{ width: `${area.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/practice"
              className="text-sm text-blue-600 hover:underline inline-flex items-center mt-4"
            >
              Practice weak areas
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </div>

          {/* Friends Activity */}
          <div className="battle-card">
            <h3 className="font-bold mb-4 flex items-center">
              <Users className="h-4 w-4 mr-2 text-purple-500" />
              Friends Activity
            </h3>
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <div className="w-8 h-8 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs mr-3">
                  J
                </div>
                <div className="flex-1">
                  <div className="font-medium">JohnMath</div>
                  <div className="text-gray-500">Won against Algebra_Ace</div>
                </div>
                <div className="text-xs text-gray-500">15m ago</div>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-8 h-8 bg-linear-to-br from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-xs mr-3">
                  S
                </div>
                <div className="flex-1">
                  <div className="font-medium">SarahVerbal</div>
                  <div className="text-gray-500">Reached Gold League</div>
                </div>
                <div className="text-xs text-gray-500">1h ago</div>
              </div>
            </div>
            <Link
              href="/friends"
              className="text-sm text-blue-600 hover:underline block mt-4"
            >
              View all friends
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
