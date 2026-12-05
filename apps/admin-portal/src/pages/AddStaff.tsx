import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  ErrorAlert,
  Input,
  Label,
  PageHeader,
  Select,
} from "@medi-care/ui";
import { ArrowLeft, Plus } from "lucide-react";
import { api } from "@/services/api";

export default function AddStaff() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    role: "receptionist",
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
      const { organization_id, ...rest } = form;
      const payload = organization_id
        ? { ...rest, organization_id }
        : rest;
      await api.post<any>("/users/", payload);
      setMessage("Staff member created successfully!");
      setForm({ email: "", password: "", full_name: "", role: "receptionist", phone: "", organization_id: "" });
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
          <Button variant="secondary" onClick={() => navigate("/staff")}>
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
              <div>
                <Label htmlFor="add-staff-full-name" required>
                  Full name
                </Label>
                <Input
                  id="add-staff-full-name"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <Label htmlFor="add-staff-email" required>
                  Email
                </Label>
                <Input
                  id="add-staff-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@company.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor="add-staff-password" required>
                  Password
                </Label>
                <Input
                  id="add-staff-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>
              <div>
                <Label htmlFor="add-staff-phone">Phone</Label>
                <Input
                  id="add-staff-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 234 567 8900"
                />
              </div>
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
              <div>
                <Label htmlFor="add-staff-role">Role</Label>
                <Select
                  id="add-staff-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {roles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="add-staff-organization">Organization</Label>
                <Input
                  id="add-staff-organization"
                  value={form.organization_id}
                  onChange={(e) =>
                    setForm({ ...form, organization_id: e.target.value })
                  }
                  placeholder="Organization ID"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/staff")}
            >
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
