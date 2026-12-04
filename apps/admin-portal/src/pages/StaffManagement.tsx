import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Table, TableHead, TableRow, TableCell, TableHead as TableHeadEl } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { api } from "@/services/api";

export default function StaffManagement() {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Staff Management</h1>
          <p className="text-gray-600">Manage hospital staff and roles</p>
        </div>
        <Button variant="default" onClick={() => {}}>
          Add Staff
        </Button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin h-8 w-8 rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
            <p className="mt-4 text-sm text-gray-500">Loading staff...</p>
          </div>
        ) : users.length === 0 ? (
          <p className="text-gray-500 text-sm">No staff found</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Organization</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell className="text-right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <tbody>
                {users.map((u) => (
                  <TableRow key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <TableCell className="text-gray-900">{u.full_name}</TableCell>
                    <TableCell className="text-gray-600">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="info" size="sm">{u.role}</Badge>
                    </TableCell>
                    <TableCell className="text-gray-600">{u.organization?.name || "-"}</TableCell>
                    <TableCell>
                      <Badge variant="success" size="sm">Active</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => {}}>
                        Edit
                      </Button>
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
