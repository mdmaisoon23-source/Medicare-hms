import { useState, useEffect } from "react";
import { StatCard } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { BarChart } from "@medi-care/ui";
import { api } from "@/services/api";

export default function RevenueReports() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBills();
  }, []);

  const loadBills = async () => {
    try {
      const res = await api.get<any[]>("/billing/bills/");
      setBills(res || []);
    } catch (err: any) {
      setError(err.message || "Failed to load billing data");
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((sum, b) => sum + (b.amount_paid || 0), 0);
  const totalDue = bills.reduce((sum, b) => sum + (b.amount_due || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Revenue Reports</h1>
        <p className="text-gray-600">View daily revenue and financial reports</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Collected" value={`$${totalRevenue}`} change="+12% from last week" changeType="positive" />
        <StatCard title="Total Due" value={`$${totalDue}`} change="+5 from yesterday" changeType="negative" />
        <StatCard title="Total Bills" value={bills.length} change="12 pending" changeType="neutral" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-4">Revenue by Month</h3>
        <div className="h-64 w-full">
          <BarChart data={[
            { label: "Jan", value: 4500 },
            { label: "Feb", value: 5200 },
            { label: "Mar", value: 4800 },
            { label: "Apr", value: 6100 },
            { label: "May", value: 5800 },
            { label: "Jun", value: 7200 },
          ]} />
        </div>
      </div>
    </div>
  );
}
