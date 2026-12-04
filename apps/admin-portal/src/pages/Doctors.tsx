import { useState, useEffect } from "react";
import { Card, TableCell } from "@medi-care/ui";
import { api } from "@/services/api";

export default function Doctors() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadDoctors = async () => {
    try {
      const res = await api.get<any>("/users/?role=doctor");
      setDoctors(res.users || []);
    } catch (err: any) {
      setMessage(err.message || "Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDoctors(); }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
        <p className="text-gray-600">Manage doctors and departments</p>
      </div>
      {message && <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : doctors.length === 0 ? (
          <p className="text-gray-500">No doctors found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Name</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Email</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Department</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Fee</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d: any) => (
                  <tr key={d.id} className="border-b border-gray-100">
                    <TableCell className="py-3 px-4 text-gray-900">{d.full_name}</TableCell>
                    <TableCell className="py-3 px-4 text-gray-900">{d.email}</TableCell>
                    <TableCell className="py-3 px-4 text-gray-900">General Medicine</TableCell>
                    <TableCell className="py-3 px-4 text-gray-900">₹500</TableCell>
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
