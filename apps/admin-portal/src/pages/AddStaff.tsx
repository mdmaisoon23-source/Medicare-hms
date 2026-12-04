import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { api } from "@/services/api";

export default function AddStaff() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "member",
    phone: "",
    organization_id: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const roles = [
    { value: "admin", label: "Admin" },
    { value: "receptionist", label: "Receptionist" },
    { value: "doctor", label: "Doctor" },
    { value: "nurse", label: "Nurse" },
    { value: "pharmacist", label: "Pharmacist" },
    { value: "lab_technician", label: "Lab Technician" },
    { value: "patient", label: "Patient" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await api.post<any>("/users/", form);
      setMessage("Staff member created successfully!");
      setForm({ email: "", password: "", full_name: "", role: "member", phone: "", organization_id: "" });
    } catch (err: any) {
      setError(err.message || "Failed to create staff");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Add Staff</h1>
        <p className="text-gray-600">Add a new staff member to the hospital</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}
      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.com"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="John Doe"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {roles.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 234 567 8900"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Organization</label>
              <Input
                value={form.organization_id}
                onChange={(e) => setForm({ ...form, organization_id: e.target.value })}
                placeholder="Organization ID"
              />
            </div>
          </div>
          <Button type="submit" variant="default" className="w-full" isLoading={loading}>
            Create Staff Member
          </Button>
        </form>
      </Card>
    </div>
  );
}
