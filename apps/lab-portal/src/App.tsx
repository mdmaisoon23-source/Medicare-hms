import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import TestCatalog from "@/pages/TestCatalog";
import OrderList from "@/pages/OrderList";
import SampleTracking from "@/pages/SampleTracking";
import ResultEntry from "@/pages/ResultEntry";
import Reports from "@/pages/Reports";

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="tests" element={<TestCatalog />} />
            <Route path="orders" element={<OrderList />} />
            <Route path="samples" element={<SampleTracking />} />
            <Route path="results" element={<ResultEntry />} />
            <Route path="reports" element={<Reports />} />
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
