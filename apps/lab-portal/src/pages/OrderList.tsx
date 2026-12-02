import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";

export default function OrderList() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadOrders = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/lab/orders/");
      if (responseOk(res)) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const responseOk = (res: Response) => res.ok;

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`http://localhost:8000/api/v1/lab/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setMessage(`Order status updated to ${status}`);
        loadOrders();
      }
    } catch (err: any) {
      setMessage(err.message || "Update failed");
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Lab Orders</h1>
        <p className="text-gray-600">View and manage lab orders</p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : orders.length === 0 ? (
          <p className="text-gray-500">No lab orders</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Patient ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Test ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Ordered By</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Date</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o: any) => (
                  <tr key={o.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{o.patient_id}</td>
                    <td className="py-3 px-4 text-gray-900">{o.test_id}</td>
                    <td className="py-3 px-4 text-gray-900">{o.ordered_by}</td>
                    <td className="py-3 px-4 text-gray-900">{o.order_date}</td>
                    <td className="py-3 px-4">
                      <Badge variant={o.status === "completed" ? "success" : o.status === "ordered" ? "info" : "warning"}>
                        {o.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      {o.status === "ordered" && (
                        <Button
                          onClick={() => updateStatus(o.id, "sample_collected")}
                          variant="success"
                          size="sm"
                        >
                          Collect Sample
                        </Button>
                      )}
                      {o.status === "sample_collected" && (
                        <Button
                          onClick={() => updateStatus(o.id, "completed")}
                          variant="success"
                          size="sm"
                        >
                          Complete
                        </Button>
                      )}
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