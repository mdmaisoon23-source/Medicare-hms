import { Outlet, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  FileHeart,
  FlaskConical,
  LayoutDashboard,
  Receipt,
  User,
} from "lucide-react";
import { AppShell, type NavItem } from "@medi-care/ui";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Appointments", to: "/appointments", icon: CalendarDays },
  { label: "Health records", to: "/records", icon: FileHeart },
  { label: "Lab reports", to: "/lab-reports", icon: FlaskConical },
  { label: "Bills & payments", to: "/bills", icon: Receipt },
  { label: "Profile", to: "/profile", icon: User },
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
      portalName="Patient"
      roleLabel="PATIENT PORTAL"
      navItems={NAV_ITEMS}
      user={user}
      onLogout={handleLogout}
      footerTitle="PATIENT SERVICES"
      footerSubtitle="Your care team"
    >
      <Outlet />
    </AppShell>
  );
}
