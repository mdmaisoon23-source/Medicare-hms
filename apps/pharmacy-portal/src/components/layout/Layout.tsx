import { Outlet, useNavigate } from "react-router-dom";
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  PackageCheck,
  Pill,
  ShoppingCart,
  TriangleAlert,
} from "lucide-react";
import { AppShell, type NavItem } from "@medi-care/ui";
import { useAuth } from "@/contexts/AuthContext";

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Medicine master", to: "/medicines", icon: Pill },
  { label: "Stock batches", to: "/batches", icon: Boxes },
  { label: "Goods receipt", to: "/grn", icon: PackageCheck },
  { label: "Dispensing", to: "/dispense", icon: ClipboardList },
  { label: "Alerts", to: "/alerts", icon: TriangleAlert },
  { label: "Purchase orders", to: "/purchase-orders", icon: ShoppingCart },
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
      portalName="Pharmacy"
      roleLabel="PHARMACY PORTAL"
      navItems={NAV_ITEMS}
      user={user}
      onLogout={handleLogout}
    >
      <Outlet />
    </AppShell>
  );
}
