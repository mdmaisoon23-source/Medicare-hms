import { Outlet, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  FilePen,
  FileText,
  FlaskConical,
  LayoutDashboard,
  ScanLine,
} from "lucide-react";
import { AppShell, type NavItem } from "@medi-care/ui";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Test catalog", to: "/tests", icon: FlaskConical },
  { label: "Orders", to: "/orders", icon: ClipboardList },
  { label: "Sample tracking", to: "/samples", icon: ScanLine },
  { label: "Result entry", to: "/results", icon: FilePen },
  { label: "Reports", to: "/reports", icon: FileText },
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
      portalName="Laboratory"
      roleLabel="LAB PORTAL"
      navItems={NAV_ITEMS}
      user={user}
      onLogout={handleLogout}
    >
      <Outlet />
    </AppShell>
  );
}
