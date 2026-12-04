import { Outlet, useNavigate } from "react-router-dom";
import {
  FlaskConical,
  LayoutDashboard,
  ListOrdered,
  Pill,
  Stethoscope,
} from "lucide-react";
import { AppShell, type NavItem } from "@medi-care/ui";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Patient queue", to: "/queue", icon: ListOrdered },
  { label: "EMR / Consultation", to: "/emr", icon: Stethoscope },
  { label: "E-prescriptions", to: "/prescription", icon: Pill },
  { label: "Lab orders", to: "/lab-orders", icon: FlaskConical },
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
      portalName="Doctor"
      roleLabel="DOCTOR PORTAL"
      navItems={NAV_ITEMS}
      user={user}
      onLogout={handleLogout}
    >
      <Outlet />
    </AppShell>
  );
}
