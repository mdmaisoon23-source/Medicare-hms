import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Table, TableHead, TableRow, TableCell } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { api } from "@/services/api";

export default function RoleAssignment() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get<any[]>("/users/");
      setUsers(res || []);
    } catch (err: any) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (userId: string, newRole: string) => {
    try {
      await api.patch(`/users/${userId}`, { role: newRole });
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    } catch (err: any) {
      setError(err.message || "Failed to update role");
    }
  };

  const roles = ["admin", "receptionist", "doctor", "nurse", "pharmacist", "lab_technician", "patient"];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Role Assignment</h1>
        <p className="text-gray-600">Assign roles to staff members</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : users.length === 0 ? (
          <p className="text-gray-500">No users found</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Current Role</TableCell>
                  <TableCell>Assign Role</TableCell>
                </TableRow>
              </TableHead>
              <tbody>
                {users.map((u) => (
                  <TableRow key={u.id} className="border-b border-gray-100">
                    <TableCell className="text-gray-900">{u.full_name}</TableCell>
                    <TableCell className="text-gray-600">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="info" size="sm">{u.role}</Badge>
                    </TableCell>
                    <TableCell>
                      <select
                        value={u.role}
                        onChange={(e) => updateRole(u.id, e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                          </option>
                        ))}
                      </select>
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
