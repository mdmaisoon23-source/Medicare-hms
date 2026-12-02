import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import MedicineMaster from "@/pages/MedicineMaster";
import StockBatches from "@/pages/StockBatches";
import GoodsReceipt from "@/pages/GoodsReceipt";
import Dispensing from "@/pages/Dispensing";
import Alerts from "@/pages/Alerts";
import PurchaseOrders from "@/pages/PurchaseOrders";

function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Router>
      {isAuthenticated ? (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="medicines" element={<MedicineMaster />} />
            <Route path="batches" element={<StockBatches />} />
            <Route path="grn" element={<GoodsReceipt />} />
            <Route path="dispense" element={<Dispensing />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="purchase-orders" element={<PurchaseOrders />} />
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
