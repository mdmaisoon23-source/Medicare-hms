import { Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  LayoutDashboard,
  ListOrdered,
  Receipt,
  UserPlus,
  Users,
} from "lucide-react";
import { AppShell, type NavItem } from "@medi-care/ui";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Patient registration", to: "/patients", icon: UserPlus },
  { label: "Patient directory", to: "/patients/list", icon: Users },
  { label: "Book appointment", to: "/appointments", icon: CalendarPlus },
  { label: "Appointments", to: "/appointments/list", icon: CalendarDays },
  { label: "Check-in queue", to: "/queue", icon: ListOrdered },
  { label: "Billing desk", to: "/billing", icon: Receipt },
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
      portalName="Reception"
      roleLabel="RECEPTION PORTAL"
      navItems={NAV_ITEMS}
      user={user}
      onLogout={handleLogout}
    >
      <Outlet />
    </AppShell>
  );
}
