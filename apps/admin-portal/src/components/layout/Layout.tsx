import { Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Building2,
  LayoutDashboard,
  Receipt,
  Settings,
  Users,
} from "lucide-react";
import { AppShell, type NavItem } from "@medi-care/ui";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Patients", to: "/patients", icon: Users },
  { label: "Staff & departments", to: "/staff", icon: Building2 },
  { label: "Billing", to: "/billing", icon: Receipt },
  { label: "Reports", to: "/reports", icon: BarChart3 },
  { label: "Settings", to: "/settings", icon: Settings },
];

export default function Layout() {
  const { user, logout: authLogout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    authLogout();
    navigate("/login");
  };

  return (
    <AppShell
      portalName="Admin"
      roleLabel="ADMIN PORTAL"
      navItems={NAV_ITEMS}
      user={user}
      onLogout={handleLogout}
    >
      <Outlet />
    </AppShell>
  );
}
