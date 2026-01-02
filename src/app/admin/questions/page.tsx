"use client";

import { useState, useEffect } from "react";
import {
  QuestionService,
  type Question,
  type QuestionType,
} from "@/lib/services/questionService";
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

export default function QuestionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    type: searchParams.get("type") || "",
    category: searchParams.get("category") || "",
    difficulty: searchParams.get("difficulty") || "",
    is_active: searchParams.get("is_active") !== "false",
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [stats, setStats] = useState<{ active: number; inactive: number }>({
    active: 0,
    inactive: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  // Load questions
  const loadQuestions = async () => {
    setLoading(true);
    try {
      const result = await QuestionService.getAllQuestions(page, 20, {
        ...filters,
        search: search || undefined,
        difficulty: filters.difficulty
          ? parseInt(filters.difficulty)
          : undefined,
      });

      if (result.success && result.data) {
        // SAFETY CHECK: Ensure all questions have options array
        const safeQuestions = result.data.questions.map((q: any) => ({
          ...q,
          options: Array.isArray(q.options) ? q.options : [],
          tags: Array.isArray(q.tags) ? q.tags : [],
          subcategory: q.subcategory || "",
          image_url: q.image_url || "",
          second_content: q.second_content || "",
          second_image_url: q.second_image_url || "",
        }));

        setQuestions(safeQuestions);
        setTotalPages(result.data.totalPages);
      }
    } catch (error) {
      console.error("Error loading questions:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load categories and stats
  const loadData = async () => {
    try {
      const categoriesResult = await QuestionService.getCategories();
      if (categoriesResult.success && categoriesResult.data) {
        setCategories(categoriesResult.data);
      }

      const statsResult = await QuestionService.getQuestionStats();
      if (statsResult.success && statsResult.data) {
        setStats({
          active: statsResult.data.active,
          inactive: statsResult.data.inactive,
        });
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  useEffect(() => {
    loadQuestions();
    loadData();
  }, [page, filters]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.category) params.set("category", filters.category);
    if (filters.difficulty) params.set("difficulty", filters.difficulty);
    if (!filters.is_active) params.set("is_active", "false");

    router.push(`?${params.toString()}`);
  }, [filters, router]);

  // Toggle question active status
  const toggleQuestionStatus = async (id: string, currentStatus: boolean) => {
    try {
      if (currentStatus) {
        await QuestionService.deleteQuestion(id);
      } else {
        await QuestionService.restoreQuestion(id);
      }
      loadQuestions(); // Refresh list
    } catch (error) {
      console.error("Error toggling question:", error);
    }
  };

  // Hard delete question
  const deleteQuestion = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to permanently delete this question? This action cannot be undone."
      )
    )
      return;

    try {
      const result = await QuestionService.hardDeleteQuestion(id);
      if (result.success) {
        loadQuestions(); // Refresh list
      }
    } catch (error) {
      console.error("Error deleting question:", error);
    }
  };

  // Handle search with debounce
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadQuestions();
  };

  // Refresh data
  const handleRefresh = () => {
    setRefreshing(true);
    loadQuestions();
    loadData();
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      type: "",
      category: "",
      difficulty: "",
      is_active: true,
    });
    setSearch("");
  };

  // Question type labels
  const typeLabels: Record<QuestionType, string> = {
    math: "Math",
    verbal: "Verbal",
    reading: "Reading",
  };

  // Difficulty labels
  const difficultyLabels: Record<number, string> = {
    1: "Easy",
    2: "Medium Easy",
    3: "Medium",
    4: "Medium Hard",
    5: "Hard",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Question Bank</h1>
          <p className="text-gray-600">
            Manage all SAT questions for battles
            {stats && (
              <span className="ml-2 text-sm text-gray-500">
                ({stats.active} active, {stats.inactive} inactive)
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center px-3 py-2 text-gray-700 hover:text-gray-900 disabled:opacity-50"
          >
            <RefreshCw
              size={20}
              className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <Link
            href="/admin/questions/new"
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add Question
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <form
          onSubmit={handleSearch}
          className="flex flex-col md:flex-row md:items-center gap-4"
        >
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search questions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Filter Toggle */}
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter size={20} className="mr-2" />
              Filters
              {showFilters && <X size={16} className="ml-2" />}
            </button>

            {/* Search Button */}
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Search
            </button>

            {/* Clear Filters */}
            {(filters.type ||
              filters.category ||
              filters.difficulty ||
              !filters.is_active ||
              search) && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                Clear All
              </button>
            )}
          </div>
        </form>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) =>
                    setFilters({ ...filters, type: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">All Types</option>
                  <option value="math">Math</option>
                  <option value="verbal">Verbal</option>
                  <option value="reading">Reading</option>
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    setFilters({ ...filters, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty
                </label>
                <select
                  value={filters.difficulty}
                  onChange={(e) =>
                    setFilters({ ...filters, difficulty: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">All Difficulties</option>
                  {[1, 2, 3, 4, 5].map((diff) => (
                    <option key={diff} value={diff}>
                      {difficultyLabels[diff]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filters.is_active.toString()}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      is_active: e.target.value === "true",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                  <option value="">All</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Questions Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading questions...</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">
              No questions found
            </h3>
            <p className="mt-2 text-gray-600">
              {search ||
              Object.values(filters).some((f) => f !== "" && f !== true)
                ? "Try changing your search or filters"
                : "Get started by adding your first question"}
            </p>
            <Link
              href="/admin/questions/new"
              className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus size={20} className="mr-2" />
              Add Your First Question
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Question
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Difficulty
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {questions.map((question) => {
                  // Get options safely
                  const options = question.options || [];
                  const tags = question.tags || [];

                  return (
                    <tr key={question.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="max-w-md">
                          <div className="text-sm font-medium text-gray-900 line-clamp-2">
                            {question.content}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {question.format} • {options.length} options
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`
                          px-2 py-1 text-xs font-medium rounded-full
                          ${
                            question.type === "math"
                              ? "bg-blue-100 text-blue-800"
                              : question.type === "verbal"
                                ? "bg-green-100 text-green-800"
                                : "bg-purple-100 text-purple-800"
                          }
                        `}
                        >
                          {typeLabels[question.type]}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div
                            className={`
                            w-24 h-2 rounded-full
                            ${
                              question.difficulty <= 2
                                ? "bg-green-200"
                                : question.difficulty <= 3
                                  ? "bg-yellow-200"
                                  : "bg-red-200"
                            }
                          `}
                          >
                            <div
                              className={`h-full rounded-full ${
                                question.difficulty <= 2
                                  ? "bg-green-500"
                                  : question.difficulty <= 3
                                    ? "bg-yellow-500"
                                    : "bg-red-500"
                              }`}
                              style={{ width: `${question.difficulty * 20}%` }}
                            />
                          </div>
                          <span className="ml-2 text-sm text-gray-600">
                            {difficultyLabels[question.difficulty]}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {question.category}
                        {question.subcategory &&
                          question.subcategory.trim() && (
                            <div className="text-xs text-gray-500">
                              {question.subcategory}
                            </div>
                          )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            toggleQuestionStatus(
                              question.id,
                              question.is_active
                            )
                          }
                          className={`
                            inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                            ${
                              question.is_active
                                ? "bg-green-100 text-green-800 hover:bg-green-200"
                                : "bg-red-100 text-red-800 hover:bg-red-200"
                            }
                          `}
                        >
                          {question.is_active ? (
                            <>
                              <Eye size={12} className="mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} className="mr-1" />
                              Inactive
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/questions/${question.id}`}
                            className="text-blue-600 hover:text-blue-900 p-1"
                            title="Edit"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => deleteQuestion(question.id)}
                            className="text-red-600 hover:text-red-900 p-1"
                            title="Delete permanently"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
    </div>
  );
}
