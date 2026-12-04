import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  ErrorAlert,
  Input,
  PageHeader,
  Select,
} from "@medi-care/ui";
import { ArrowLeft, Plus } from "lucide-react";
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
    <div className="space-y-6">
      <PageHeader
        title="Add staff"
        subtitle="Create a staff account and assign appropriate access."
        actions={
          <Button variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to staff
          </Button>
        }
      />

      {error && (
        <ErrorAlert
          title="Unable to create staff account"
          message={error}
        />
      )}
      {message && (
        <Alert
          variant="success"
          title="Staff member created"
          description={message}
        />
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Personal details
              </h2>
              <p className="mt-1 text-sm text-muted">
                Required fields are marked with an asterisk.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <Input
                label="Full name"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="John Doe"
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.com"
                required
              />
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                required
              />
              <Input
                label="Phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 234 567 8900"
              />
            </div>
          </section>

          <div className="border-t border-border" />

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Department &amp; access
              </h2>
              <p className="mt-1 text-sm text-muted">
                Assign the staff member's role and organization.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <Select
                label="Role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {roles.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </Select>
              <Input
                label="Organization"
                value={form.organization_id}
                onChange={(e) =>
                  setForm({ ...form, organization_id: e.target.value })
                }
                placeholder="Organization ID"
              />
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary">
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={loading}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create staff account
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
