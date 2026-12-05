import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  ErrorAlert,
  Input,
  Label,
  PageHeader,
  Select,
  Skeleton,
} from "@medi-care/ui";
import { ArrowLeft, Save } from "lucide-react";
import { api } from "@/services/api";

export default function EditStaff() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState({
    email: "",
    full_name: "",
    role: "member",
    phone: "",
    organization_id: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadUser();
  }, [id]);

  const loadUser = async () => {
    try {
      const res = await api.get<any>(`/users/${id}`);
      setForm({
        email: res.email || "",
        full_name: res.full_name || "",
        role: res.role || "member",
        phone: res.phone || "",
        organization_id: res.organization_id || "",
      });
    } catch (err: any) {
      setError(err.message || "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await api.patch<any>(`/users/${id}`, form);
      setMessage("Staff member updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update staff");
    } finally {
      setSaving(false);
    }
  };

  const roles = [
    { value: "admin", label: "Admin" },
    { value: "receptionist", label: "Receptionist" },
    { value: "doctor", label: "Doctor" },
    { value: "nurse", label: "Nurse" },
    { value: "pharmacist", label: "Pharmacist" },
    { value: "lab_technician", label: "Lab Technician" },
    { value: "patient", label: "Patient" },
  ];

  const headerActions = (
    <Button variant="secondary" onClick={() => navigate("/staff")}>
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to staff
    </Button>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Edit staff"
          subtitle="Update staff details, department and account status."
          actions={headerActions}
        />
        <Card>
          <Skeleton variant="text" lines={8} />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Edit staff"
          subtitle="Update staff details, department and account status."
          actions={headerActions}
        />
        <ErrorAlert
          title="Unable to load staff member"
          message={error}
          onRetry={loadUser}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit staff"
        subtitle="Update staff details, department and account status."
        actions={headerActions}
      />

      {message && (
        <Alert
          variant="success"
          title="Staff member updated"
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
                <Label htmlFor="edit-staff-full-name" required>
                  Full name
                </Label>
                <Input
                  id="edit-staff-full-name"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-staff-email" required>
                  Email
                </Label>
                <Input
                  id="edit-staff-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-staff-phone">Phone</Label>
                <Input
                  id="edit-staff-phone"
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
                Update the staff member's role and organization.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <div>
                <Label htmlFor="edit-staff-role">Role</Label>
                <Select
                  id="edit-staff-role"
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
                <Label htmlFor="edit-staff-organization">Organization</Label>
                <Input
                  id="edit-staff-organization"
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
            <Button type="submit" variant="primary" isLoading={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
