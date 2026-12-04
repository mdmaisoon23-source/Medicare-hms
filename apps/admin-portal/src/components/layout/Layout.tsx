import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { logout } from "@medi-care/auth";

interface NavItem {
  label: string;
  to: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/" },
  { label: "Patients", to: "/patients" },
  { label: "Staff & departments", to: "/staff" },
  { label: "Billing", to: "/billing" },
  { label: "Reports", to: "/reports" },
  { label: "Settings", to: "/settings" },
];

export default function Layout() {
  const { user, logout: authLogout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    authLogout();
    navigate("/login");
  };

  const getNavClass = (isActive: boolean) =>
    `px-4 py-3 rounded-lg text-gray-700 transition-colors ${
      isActive
        ? "bg-indigo-50 text-indigo-600 font-medium"
        : "hover:bg-gray-100"
    }`;

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-indigo-600">MediCare</h1>
          <p className="text-sm text-gray-500">Admin Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) => getNavClass(isActive)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
          >
            Sign Out
          </button>
          <p className="text-xs text-gray-500 mt-2">
            {user?.full_name} ({user?.role})
          </p>
        </div>
      </aside>
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">Admin</h1>
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-gray-600 uppercase">
              {user?.role}
            </span>
          </div>
        </header>
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  );
}
