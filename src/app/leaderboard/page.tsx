"use client";

import { useUser } from "@clerk/nextjs";
import {
  Trophy,
  Crown,
  TrendingUp,
  Users,
  Flame,
  Sword,
  LogIn,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";

interface LeaderboardUser {
  id: string;
  rank: number;
  username: string;
  rating: number;
  wins: number;
  losses: number;
  streak: number;
  change: "up" | "down" | "same";
}

interface LeaderboardStats {
  total_players: number;
  active_players: number;
  total_battles: number;
  top_player: {
    username: string;
    rating: number;
    user_id: string;
  };
}

interface UserRank {
  rank: number;
  rating: number;
  weekly_change: number;
}

export default function LeaderboardPage() {
  const { isSignedIn, isLoaded, user } = useUser();
  const [timeFilter, setTimeFilter] = useState<"all" | "weekly" | "monthly">(
    "all"
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [stats, setStats] = useState<LeaderboardStats | null>(null);
  const [userRank, setUserRank] = useState<UserRank | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Fetch leaderboard data
  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/leaderboard?timeFilter=${timeFilter}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to fetch leaderboard");
      }

      setLeaderboard(data.data.leaderboard);
      setStats(data.data.stats);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error("Error fetching leaderboard:", err);
      setError(err.message || "Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's personal rank
  const fetchUserRank = async () => {
    if (!user?.id) return;

    try {
      const response = await fetch(`/api/leaderboard/user?userId=${user.id}`);
      const data = await response.json();

      if (data.success) {
        setUserRank(data.data);
      }
    } catch (err) {
      console.error("Error fetching user rank:", err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchLeaderboard();
  }, [timeFilter]);

  // Fetch user rank when user is loaded
  useEffect(() => {
    if (isSignedIn && user) {
      fetchUserRank();
    }
  }, [isSignedIn, user]);

  // Set up real-time updates (polling every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchLeaderboard();
      if (isSignedIn) {
        fetchUserRank();
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [isSignedIn]);

  const handleRefresh = () => {
    fetchLeaderboard();
    if (isSignedIn) {
      fetchUserRank();
    }
  };

  const getUserRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case 2:
        return "bg-gray-100 text-gray-800 border-gray-200";
      case 3:
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-blue-50 text-blue-800 border-blue-100";
    }
  };

  // Calculate win percentage
  const calculateWinPercentage = (wins: number, losses: number) => {
    const total = wins + losses;
    return total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";
  };

  // Show loading state
  if (!isLoaded || (loading && leaderboard.length === 0)) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error && leaderboard.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Failed to Load
          </h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchLeaderboard}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-between w-full mb-8">
          <div></div>
          <div className="inline-block p-3 bg-linear-to-br from-yellow-100 to-orange-100 rounded-2xl">
            <Trophy className="h-12 w-12 text-yellow-600" />
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
            title="Refresh leaderboard"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        <h1 className="text-4xl font-bold mb-4">SAT Royale Leaderboard</h1>
        <p className="text-gray-600 mb-8">
          Compete with students worldwide. Can you reach the top?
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

        {/* Time Filters */}
        <div className="inline-flex rounded-lg border overflow-hidden mb-8">
          {(["all", "weekly", "monthly"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              disabled={loading}
              className={`px-6 py-2 font-medium capitalize transition-colors ${
                timeFilter === filter
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              } disabled:opacity-50`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="battle-card">
            <div className="flex items-center">
              <Crown className="h-8 w-8 text-yellow-500 mr-3" />
              <div>
                <div className="text-2xl font-bold">
                  {stats.top_player.username}
                </div>
                <div className="text-sm text-gray-500">
                  Top Player • {stats.top_player.rating} rating
                </div>
              </div>
            </div>
          </div>

          <div className="battle-card">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-500 mr-3" />
              <div>
                <div className="text-2xl font-bold">
                  {stats.top_player.rating}
                </div>
                <div className="text-sm text-gray-500">Highest Rating</div>
              </div>
            </div>
          </div>

          <div className="battle-card">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 text-blue-500 mr-3" />
              <div>
                <div className="text-2xl font-bold">
                  {stats.total_battles.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Total Battles</div>
              </div>
            </div>
          </div>

          <div className="battle-card">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-500 mr-3" />
              <div>
                <div className="text-2xl font-bold">
                  {stats.active_players.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Active Players</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="battle-card overflow-hidden mb-8">
        {leaderboard.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No players on the leaderboard yet. Be the first!
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="py-4 px-6 text-left font-bold">Rank</th>
                    <th className="py-4 px-6 text-left font-bold">Player</th>
                    <th className="py-4 px-6 text-left font-bold">Rating</th>
                    <th className="py-4 px-6 text-left font-bold">Record</th>
                    <th className="py-4 px-6 text-left font-bold">Streak</th>
                    <th className="py-4 px-6 text-left font-bold">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-full border ${getUserRankColor(user.rank)}`}
                        >
                          <span className="font-bold">{user.rank}</span>
                          {user.rank <= 3 && <Crown className="h-4 w-4 ml-1" />}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold mr-3">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold">{user.username}</div>
                            <div className="text-sm text-gray-500">
                              Level {Math.floor(user.rating / 100)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-xl font-bold">{user.rating}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold">
                          {user.wins}W - {user.losses}L
                        </div>
                        <div className="text-sm text-gray-500">
                          {calculateWinPercentage(user.wins, user.losses)}% Win
                          Rate
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center">
                          <Flame
                            className={`h-4 w-4 mr-2 ${
                              user.streak >= 10
                                ? "text-red-500"
                                : user.streak >= 5
                                  ? "text-orange-500"
                                  : "text-yellow-500"
                            }`}
                          />
                          <span className="font-bold">{user.streak}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                            user.change === "up"
                              ? "bg-green-100 text-green-700"
                              : user.change === "down"
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {user.change === "up" && "↗"}
                          {user.change === "down" && "↘"}
                          {user.change === "same" && "→"}
                          {user.change !== "same" && " 7"}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t px-6 py-4 text-sm text-gray-500 bg-gray-50">
              Showing {leaderboard.length} top players • Updates every 30
              seconds
            </div>
          </>
        )}
      </div>

      {/* Your Ranking (Only for Authenticated Users) */}
      {isSignedIn ? (
        <div className="battle-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Your Ranking</h3>
            {userRank && userRank.weekly_change > 0 && (
              <div className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                +{userRank.weekly_change} this week
              </div>
            )}
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold mr-4">
                {user?.firstName?.charAt(0).toUpperCase() ||
                  user?.username?.charAt(0).toUpperCase() ||
                  "Y"}
              </div>
              <div>
                <div className="font-bold">
                  {user?.firstName || user?.username || "You"}
                </div>
                <div className="text-sm text-gray-500">
                  Rating: {userRank?.rating || "Loading..."}
                </div>
              </div>
            </div>
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-3 md:space-y-0 md:space-x-8">
              <div className="text-center md:text-right">
                <div className="text-2xl font-bold">
                  #{userRank?.rank || "?"}
                </div>
                <div className="text-sm text-gray-500">Global Rank</div>
              </div>
              <Link
                href="/battle"
                className="btn-primary inline-flex items-center justify-center px-6 py-3 group"
              >
                <Sword className="mr-2 h-4 w-4" />
                Battle to Rank Up
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Call to Action for Unauthenticated Users */
        <div className="battle-card bg-linear-to-br from-blue-50 to-purple-50 border-blue-200">
          <div className="text-center py-8">
            <div className="inline-block p-4 bg-white rounded-2xl mb-6 shadow-lg">
              <Trophy className="h-12 w-12 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold mb-4">
              Claim Your Spot on the Leaderboard!
            </h3>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Sign up to track your progress, compete with other students, and
              climb the ranks. Your first 10 battles are completely free!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/sign-up"
                className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center group"
              >
                <LogIn className="mr-2 h-5 w-5" />
                Sign Up & Start Battling
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/sign-in"
                className="bg-white text-gray-800 border-2 border-gray-200 hover:border-blue-300 font-bold py-4 px-8 rounded-lg text-lg transition-all inline-flex items-center justify-center"
              >
                Already have an account? Sign In
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* How to Climb Section */}
      <div className="mt-8 grid md:grid-cols-3 gap-6">
        <div className="battle-card text-center">
          <div className="p-3 bg-blue-100 rounded-xl inline-block mb-4">
            <Sword className="h-8 w-8 text-blue-600" />
          </div>
          <h4 className="font-bold mb-2">Win Battles</h4>
          <p className="text-sm text-gray-600">
            Each win increases your rating and moves you up the leaderboard.
          </p>
        </div>

        <div className="battle-card text-center">
          <div className="p-3 bg-green-100 rounded-xl inline-block mb-4">
            <Flame className="h-8 w-8 text-green-600" />
          </div>
          <h4 className="font-bold mb-2">Build Streaks</h4>
          <p className="text-sm text-gray-600">
            Consecutive wins give bonus points and special rewards.
          </p>
        </div>

        <div className="battle-card text-center">
          <div className="p-3 bg-purple-100 rounded-xl inline-block mb-4">
            <TrendingUp className="h-8 w-8 text-purple-600" />
          </div>
          <h4 className="font-bold mb-2">Improve Consistency</h4>
          <p className="text-sm text-gray-600">
            Higher win rates against stronger opponents boost your rank faster.
          </p>
        </div>
      </div>
    </div>
  );
}
