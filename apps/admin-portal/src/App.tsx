import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import StaffManagement from "@/pages/StaffManagement";
import Doctors from "@/pages/Doctors";
import Departments from "@/pages/Departments";
import RevenueReports from "@/pages/RevenueReports";
import AuditLog from "@/pages/AuditLog";
import BedBoard from "@/pages/BedBoard";
import AdmitDischarge from "@/pages/AdmitDischarge";

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="departments" element={<Departments />} />
            <Route path="reports" element={<RevenueReports />} />
            <Route path="audit" element={<AuditLog />} />
            <Route path="bed-board" element={<BedBoard />} />
            <Route path="admit-discharge" element={<AdmitDischarge />} />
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
