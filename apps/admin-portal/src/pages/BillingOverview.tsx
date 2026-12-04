import { useState, useEffect } from "react";
import { StatCard } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Table, TableHead, TableRow, TableCell } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { api } from "@/services/api";

export default function BillingOverview() {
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
      setError(err.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((sum, b) => sum + (b.amount_paid || 0), 0);
  const totalDue = bills.reduce((sum, b) => sum + (b.amount_due || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Billing Overview</h1>
        <p className="text-gray-600">View billing and payment status</p>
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
        <h3 className="text-sm font-medium text-gray-500 mb-4">Recent Bills</h3>
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : bills.length === 0 ? (
          <p className="text-gray-500">No bills found</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Bill Number</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Paid</TableCell>
                  <TableCell>Due</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <tbody>
                {bills.slice(0, 10).map((b) => (
                  <TableRow key={b.id} className="border-b border-gray-100">
                    <TableCell className="text-gray-900">{b.bill_number}</TableCell>
                    <TableCell className="text-gray-900">{b.patient_id}</TableCell>
                    <TableCell className="text-gray-600">{b.bill_type}</TableCell>
                    <TableCell className="text-gray-900">${b.grand_total}</TableCell>
                    <TableCell className="text-gray-600">${b.amount_paid}</TableCell>
                    <TableCell className="text-gray-600">${b.amount_due}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          b.status === "paid" ? "success" : b.status === "partial" ? "warning" : "info"
                        }
                        size="sm"
                      >
                        {b.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
