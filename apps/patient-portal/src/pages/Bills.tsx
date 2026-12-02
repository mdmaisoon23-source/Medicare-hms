import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";

export default function Bills() {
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
      setMessage(err.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Bills & Payments</h1>
        <p className="text-gray-600">View bills and make payments</p>
      </div>

      {message && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : bills.length === 0 ? (
          <p className="text-gray-500">No bills found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Bill Number</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Type</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Total</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Paid</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Due</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b: any) => (
                  <tr key={b.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{b.bill_number}</td>
                    <td className="py-3 px-4 text-gray-900">{b.bill_type}</td>
                    <td className="py-3 px-4 text-gray-900">₹{b.grand_total}</td>
                    <td className="py-3 px-4 text-gray-900">₹{b.amount_paid}</td>
                    <td className="py-3 px-4 text-gray-900">₹{b.amount_due}</td>
                    <td className="py-3 px-4">
                      <Badge variant={b.status === "paid" ? "success" : b.status === "partial" ? "warning" : "info"}>
                        {b.status}
                      </Badge>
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