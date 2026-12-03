import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";
import { api } from "@/services/api";

export default function RevenueReports() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadBills = async () => {
    try {
      const res = await api.get<any>("/billing/bills/");
      if (res.ok) {
        setBills(data.bills || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load billing data");
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((sum, b) => sum + (b.amount_paid || 0), 0);
  const totalDue = bills.reduce((sum, b) => sum + (b.amount_due || 0), 0);

  useEffect(() => { loadBills(); }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Revenue Reports</h1>
        <p className="text-gray-600">View daily revenue and financial reports</p>
      </div>
      {message && <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Total Collected</h3>
          <p className="text-2xl font-bold text-green-600">₹{totalRevenue}</p>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Total Due</h3>
          <p className="text-2xl font-bold text-yellow-600">₹{totalDue}</p>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500">Total Bills</h3>
          <p className="text-2xl font-bold text-gray-900">{bills.length}</p>
        </Card>
      </div>
    </div>
  );
}
