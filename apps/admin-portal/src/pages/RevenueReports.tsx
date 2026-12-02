import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";

export default function RevenueReports() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadBills = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/billing/bills/");
      if (res.ok) {
        const data = await res.json();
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

  useEffect(() => {
    loadBills();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Revenue Reports</h1>
        <p className="text-gray-600">View daily revenue and financial reports</p>
      </div>

      {message && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>
      )}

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

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-4">Recent Bills</h3>
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : bills.length === 0 ? (
          <p className="text-gray-500">No billing data</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Bill Number</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Patient</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Type</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Total</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {bills.slice(0, 10).map((b: any) => (
                  <tr key={b.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{b.bill_number}</td>
                    <td className="py-3 px-4 text-gray-900">{b.patient_id}</td>
                    <td className="py-3 px-4 text-gray-900">{b.bill_type}</td>
                    <td className="py-3 px-4 text-gray-900">₹{b.grand_total}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        b.status === "paid" ? "bg-green-100 text-green-600" : b.status === "partial" ? "bg-yellow-100 text-yellow-600" : "bg-gray-100 text-gray-600"
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}