import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import PatientQueue from "@/pages/PatientQueue";
import PatientHistory from "@/pages/PatientHistory";
import EMR from "@/pages/EMR";
import EPrescription from "@/pages/EPrescription";
import LabOrders from "@/pages/LabOrders";

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="queue" element={<PatientQueue />} />
            <Route path="patients/:id/history" element={<PatientHistory />} />
            <Route path="emr" element={<EMR />} />
            <Route path="prescription" element={<EPrescription />} />
            <Route path="lab-orders" element={<LabOrders />} />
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
