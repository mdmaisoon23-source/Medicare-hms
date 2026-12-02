import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";

export default function AuditLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadLogs = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/audit/logs/");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-600">View audit trail of patient record access</p>
      </div>

      {message && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : logs.length === 0 ? (
          <p className="text-gray-500">No audit records found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">User ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Action</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Entity</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Entity ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 20).map((l: any) => (
                  <tr key={l.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{l.user_id || "--"}</td>
                    <td className="py-3 px-4 text-gray-900">{l.action}</td>
                    <td className="py-3 px-4 text-gray-900">{l.entity_type}</td>
                    <td className="py-3 px-4 text-gray-900">{l.entity_id}</td>
                    <td className="py-3 px-4 text-gray-900">{l.created_at}</td>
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