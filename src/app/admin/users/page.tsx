"use client";

import { useState, useEffect, JSX } from "react";
import { UserService, type User } from "@/lib/services/userService";
import {
  Search,
  Filter,
  User as UserIcon,
  Trophy,
  TrendingUp,
  Shield,
  Ban,
  Mail,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

type UserStatus = "online" | "offline" | "in_battle" | "searching";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<UserStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    online: 0,
    in_battle: 0,
    searching: 0,
    offline: 0,
    average_rating: 0,
  });

  // Load users and stats
  const loadUsers = async () => {
    setLoading(true);
    try {
      const result = await UserService.getAllUsers(page, 20, {
        status: filter !== "all" ? filter : undefined,
        search: search || undefined,
      });

      if (result.success && result.data) {
        setUsers(result.data.users);
        setTotalPages(result.data.totalPages);
      }
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const result = await UserService.getUserStats();
      if (result.success && result.data) {
        setStats(result.data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  useEffect(() => {
    loadUsers();
    loadStats();
  }, [page, filter]);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers();
  };

  // Status colors and icons
  const statusColors: Record<UserStatus, string> = {
    online: "bg-green-100 text-green-800",
    offline: "bg-gray-100 text-gray-800",
    in_battle: "bg-blue-100 text-blue-800",
    searching: "bg-yellow-100 text-yellow-800",
  };

  const statusIcons: Record<UserStatus, JSX.Element> = {
    online: <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />,
    offline: <div className="w-2 h-2 bg-gray-400 rounded-full mr-2" />,
    in_battle: <div className="w-2 h-2 bg-blue-500 rounded-full mr-2" />,
    searching: <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2" />,
  };

  // Calculate win rate
  const calculateWinRate = (wins: number, losses: number) => {
    const total = wins + losses;
    return total > 0 ? ((wins / total) * 100).toFixed(1) : "0.0";
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <p className="text-gray-600 mt-2">
            Manage players, monitor activity, and view performance statistics
          </p>
        </div>
        <button
          onClick={() => {
            loadUsers();
            loadStats();
          }}
          className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <RefreshCw size={20} className="mr-2" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-50">
              <UserIcon className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.total}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Total Users</h3>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-green-50">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.online}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Online Now</h3>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-blue-50">
              <Trophy className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.average_rating}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">Avg Rating</h3>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-purple-50">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.in_battle}
            </span>
          </div>
          <h3 className="text-sm font-medium text-gray-600">In Battle</h3>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <form
          onSubmit={handleSearch}
          className="flex flex-col md:flex-row md:items-center gap-4"
        >
          <div className="flex-1">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search users by username or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as UserStatus | "all")}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">All Status</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="in_battle">In Battle</option>
              <option value="searching">Searching</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">
              No users found
            </h3>
            <p className="text-gray-600 mt-2">
              {search || filter !== "all"
                ? "Try changing your search or filters"
                : "No users registered yet"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Win/Loss
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Battles
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 shrink-0">
                          {user.avatar_url ? (
                            <img
                              src={user.avatar_url}
                              alt={user.username}
                              className="h-10 w-10 rounded-full"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <UserIcon className="h-5 w-5 text-blue-600" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {user.username}
                          </div>
                          <div className="text-xs text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusColors[user.current_status as UserStatus]}`}
                      >
                        {statusIcons[user.current_status as UserStatus]}
                        {user.current_status.replace("_", " ")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {user.rating}
                      </div>
                      <div className="text-xs text-gray-500">
                        {user.streak} win streak
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {user.wins}W / {user.losses}L
                      </div>
                      <div className="text-xs text-gray-500">
                        {calculateWinRate(user.wins, user.losses)}% win rate
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {user.total_battles} played
                      <div className="text-xs text-gray-500">
                        Avg:{" "}
                        {user.total_battles > 0
                          ? Math.round(user.total_score / user.total_battles)
                          : 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Send Message"
                          onClick={() => {
                            // Implement send message
                          }}
                        >
                          <Mail size={16} />
                        </button>
                        <button
                          className="text-yellow-600 hover:text-yellow-900 p-1"
                          title="Reset Password"
                          onClick={async () => {
                            if (
                              confirm(`Reset password for ${user.username}?`)
                            ) {
                              const result =
                                await UserService.resetUserPassword(user.id);
                              if (result.success) {
                                alert("Password reset email sent!");
                              }
                            }
                          }}
                        >
                          <Shield size={16} />
                        </button>
                        <button
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Ban User"
                          onClick={async () => {
                            const action = user.is_banned ? "unban" : "ban";
                            if (confirm(`${action} ${user.username}?`)) {
                              const result = await UserService.toggleUserBan(
                                user.id,
                                !user.is_banned
                              );
                              if (result.success) {
                                loadUsers();
                              }
                            }
                          }}
                        >
                          <Ban size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Page <span className="font-medium">{page}</span> of{" "}
                <span className="font-medium">{totalPages}</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Management Tips */}
      <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-blue-500 mr-2 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-medium text-blue-800">User Management Tips</h3>
            <ul className="text-sm text-blue-700 mt-2 space-y-1 list-disc pl-5">
              <li>
                Monitor users with suspicious win rates (potential cheaters)
              </li>
              <li>Engage with top players to keep them active</li>
              <li>Reset passwords only upon user request with verification</li>
              <li>Use bans sparingly - consider temporary suspensions first</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
