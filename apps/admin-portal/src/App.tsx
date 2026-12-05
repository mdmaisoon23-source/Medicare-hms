import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import PatientsList from "@/pages/PatientsList";
import RegisterPatient from "@/pages/RegisterPatient";
import PatientProfile from "@/pages/PatientProfile";
import StaffManagement from "@/pages/StaffManagement";
import AddStaff from "@/pages/AddStaff";
import EditStaff from "@/pages/EditStaff";
import RoleAssignment from "@/pages/RoleAssignment";
import Departments from "@/pages/Departments";
import BillingOverview from "@/pages/BillingOverview";
import RevenueReports from "@/pages/RevenueReports";
import AuditLog from "@/pages/AuditLog";
import Settings from "@/pages/Settings";
import AccessDenied from "@/pages/AccessDenied";

function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user || user.role !== "admin") {
    return <Navigate to="/access-denied" replace />;
  }
  return <>{children}</>;
}

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<RoleGuard><PatientsList /></RoleGuard>} />
            <Route path="patients/new" element={<RoleGuard><RegisterPatient /></RoleGuard>} />
            <Route path="patients/:id" element={<RoleGuard><PatientProfile /></RoleGuard>} />
            <Route path="staff" element={<RoleGuard><StaffManagement /></RoleGuard>} />
            <Route path="staff/add" element={<RoleGuard><AddStaff /></RoleGuard>} />
            <Route path="staff/edit/:id" element={<RoleGuard><EditStaff /></RoleGuard>} />
            <Route path="staff/role/:id" element={<RoleGuard><RoleAssignment /></RoleGuard>} />
            <Route path="departments" element={<RoleGuard><Departments /></RoleGuard>} />
            <Route path="billing" element={<RoleGuard><BillingOverview /></RoleGuard>} />
            <Route path="reports" element={<RoleGuard><RevenueReports /></RoleGuard>} />
            <Route path="audit" element={<RoleGuard><AuditLog /></RoleGuard>} />
            <Route path="settings" element={<RoleGuard><Settings /></RoleGuard>} />
            <Route path="access-denied" element={<AccessDenied />} />
          </Route>
          <Route path="login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Router>
  );
}

export default App;
