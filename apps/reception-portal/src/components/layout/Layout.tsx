import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { removeToken, removeUser, getUser } from "@medi-care/auth";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-indigo-600">MediCare</h1>
          <p className="text-sm text-gray-500">Reception Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <NavLink to="/" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`} end>Dashboard</NavLink>
          <NavLink to="/patients" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`}>Patient Registration</NavLink>
          <NavLink to="/patients/list" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`}>Patient List</NavLink>
          <NavLink to="/appointments" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`}>Book Appointment</NavLink>
          <NavLink to="/appointments/list" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`}>Appointments</NavLink>
          <NavLink to="/queue" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`}>Live Token Queue</NavLink>
          <NavLink to="/billing" className={({ isActive }) => `px-4 py-3 rounded-lg text-gray-700 ${isActive ? "bg-indigo-50 text-indigo-600 font-medium" : "hover:bg-gray-100"}`}>Billing</NavLink>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <button onClick={handleLogout} className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded">Sign Out</button>
          <p className="text-xs text-gray-500 mt-2">{user?.full_name} ({user?.role})</p>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">Reception</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{new Date().toLocaleDateString()}</span>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
