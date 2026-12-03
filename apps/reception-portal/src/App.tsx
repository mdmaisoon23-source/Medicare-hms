import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import PatientRegistration from "@/pages/PatientRegistration";
import PatientList from "@/pages/PatientList";
import AppointmentBooking from "@/pages/AppointmentBooking";
import AppointmentList from "@/pages/AppointmentList";
import LiveTokenQueue from "@/pages/LiveTokenQueue";
import BillingDesk from "@/pages/BillingDesk";

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<PatientRegistration />} />
            <Route path="patients/list" element={<PatientList />} />
            <Route path="appointments" element={<AppointmentBooking />} />
            <Route path="appointments/list" element={<AppointmentList />} />
            <Route path="queue" element={<LiveTokenQueue />} />
            <Route path="billing" element={<BillingDesk />} />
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
