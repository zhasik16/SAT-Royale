"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  BarChart3,
  Settings,
  Users,
  FileQuestion,
  Home,
  Menu,
  X,
  LogOut,
  Shield,
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: <Home size={20} />, label: "Dashboard" },
  {
    href: "/admin/questions",
    icon: <FileQuestion size={20} />,
    label: "Questions",
  },
  { href: "/admin/stats", icon: <BarChart3 size={20} />, label: "Statistics" },
  { href: "/admin/users", icon: <Users size={20} />, label: "Users" },
  { href: "/admin/settings", icon: <Settings size={20} />, label: "Settings" },
];

// Helper function to check authentication
const checkAdminAuth = (): boolean => {
  if (typeof window === "undefined") return false;

  const auth = localStorage.getItem("admin_authenticated");
  const authTime = localStorage.getItem("admin_auth_time");

  if (auth !== "true" || !authTime) return false;

  // Check if auth is older than 12 hours (43200000 ms)
  const hoursSinceAuth = (Date.now() - parseInt(authTime)) / (1000 * 60 * 60);
  return hoursSinceAuth < 12;
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Check authentication
    const auth = checkAdminAuth();
    setIsAuthenticated(auth);
    setLoading(false);

    if (!auth && pathname !== "/admin/login") {
      router.push("/admin/login");
    }
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.removeItem("admin_authenticated");
    localStorage.removeItem("admin_auth_time");
    sessionStorage.removeItem("admin_authenticated");
    setIsAuthenticated(false);
    router.push("/admin/login");
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated and not on login page, show nothing (will redirect)
  if (!isAuthenticated && pathname !== "/admin/login") {
    return null;
  }

  // If on login page, just render children (the login form)
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Regular admin layout for authenticated users
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg bg-white shadow-md border border-gray-200"
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-gray-200
        transform transition-transform duration-200 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0
        flex flex-col
      `}
      >
        {/* Header */}
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h1 className="text-lg font-bold text-gray-800">SAT Royale</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`
                flex items-center px-4 py-3 rounded-lg transition-all duration-150
                ${
                  pathname === item.href
                    ? "bg-blue-50 text-blue-700 border-l-4 border-blue-600 font-medium"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 border-l-4 border-transparent"
                }
              `}
            >
              <span className="mr-3">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 space-y-3">
          <div className="px-3 py-2 bg-green-50 rounded-lg border border-green-100">
            <div className="flex items-center text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <span className="text-green-700 font-medium">
                Admin Session Active
              </span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Session expires in 12 hours
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm text-gray-700 hover:text-red-700 hover:bg-red-50 border border-gray-200 rounded-lg transition-colors"
          >
            <LogOut size={16} className="mr-2" />
            Sign Out
          </button>

          <Link
            href="/"
            className="flex items-center justify-center text-sm text-gray-600 hover:text-gray-900 py-2"
          >
            <Home size={16} className="mr-2" />
            Back to App
          </Link>
        </div>
      </aside>

      {/* Main content - REMOVED container padding since root layout already has it */}
      <main className="lg:ml-64">
        <div className="max-w-7xl mx-auto p-4 lg:p-6">
          {/* Admin header */}
          <div className="mb-6 lg:mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Admin Dashboard
                </h1>
                <p className="text-gray-600 mt-1">
                  Manage your SAT Royale platform
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="hidden lg:flex items-center text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
                  <Shield size={14} className="mr-1.5" />
                  Administrator Mode
                </div>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-600 hover:text-red-700 flex items-center"
                >
                  <LogOut size={16} className="mr-1.5" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>

          {children}
        </div>
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
