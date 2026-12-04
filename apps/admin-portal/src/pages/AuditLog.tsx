import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";
import { Table, TableHead, TableRow, TableCell } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { api } from "@/services/api";

export default function AuditLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const res = await api.get<any[]>("/audit/logs/");
      setLogs(res || []);
    } catch (err: any) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Audit Log</h1>
        <p className="text-gray-600">View audit trail of patient record access</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : logs.length === 0 ? (
          <p className="text-gray-500">No audit records found</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Time</TableCell>
                  <TableCell>User</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>Entity</TableCell>
                  <TableCell>Entity ID</TableCell>
                </TableRow>
              </TableHead>
              <tbody>
                {logs.slice(0, 20).map((l) => (
                  <TableRow key={l.id} className="border-b border-gray-100">
                    <TableCell className="text-gray-600">{l.created_at || "-"}</TableCell>
                    <TableCell className="text-gray-900">{l.user_id || "-"}</TableCell>
                    <TableCell className="text-gray-600">{l.action}</TableCell>
                    <TableCell className="text-gray-600">{l.entity_type}</TableCell>
                    <TableCell className="text-gray-600">{l.entity_id}</TableCell>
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
