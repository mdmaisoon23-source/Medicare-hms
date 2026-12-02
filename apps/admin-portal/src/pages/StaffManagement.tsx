import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

export default function StaffManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "receptionist",
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/users/");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("http://localhost:8000/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(errorData.detail || "Registration failed");
      }
      setMessage("Staff member created successfully!");
      setForm({ email: "", password: "", full_name: "", role: "receptionist" });
      loadUsers();
    } catch (err: any) {
      setError(err.message || "Failed to create staff");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const roles = ["admin", "receptionist", "doctor", "nurse", "pharmacist", "lab_technician"];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
        <p className="text-gray-600">Manage hospital staff and roles</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}
      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <form onSubmit={createUser} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <Input
            label="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Add Staff Member
        </Button>
      </form>

      <Card>
        <h3 className="text-sm font-medium text-gray-500 mb-4">Staff Directory</h3>
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : users.length === 0 ? (
          <p className="text-sm text-gray-500">No staff members found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Name</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Email</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{u.full_name}</td>
                    <td className="py-3 px-4 text-gray-900">{u.email}</td>
                    <td className="py-3 px-4">
                      <Badge variant="info">{u.role}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}