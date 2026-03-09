import { NavLink, Outlet } from "react-router-dom";
import { MessageSquare, FileText, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/services/api";

export default function Layout() {
  const [healthy, setHealthy] = useState<boolean | null>(null);

  useEffect(() => {
    api.health().then(() => setHealthy(true)).catch(() => setHealthy(false));
  }, []);

  return (
    <div className="flex h-full flex-col">
      {/* Top nav */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">
            M42 <span className="font-normal text-gray-500">Clinical Practice Guidelines</span>
          </h1>
        </div>

        <nav className="flex items-center gap-1">
          <NavLink
            to="/chat"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-50 text-primary-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <MessageSquare className="h-4 w-4" />
            Chat
          </NavLink>
          <NavLink
            to="/documents"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-50 text-primary-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <FileText className="h-4 w-4" />
            Documents
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 text-sm">
          <span
            className={`h-2 w-2 rounded-full ${
              healthy === true
                ? "bg-green-500"
                : healthy === false
                ? "bg-red-500"
                : "bg-yellow-500"
            }`}
          />
          <span className="text-gray-500">
            {healthy === true ? "API Connected" : healthy === false ? "API Offline" : "Connecting..."}
          </span>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
