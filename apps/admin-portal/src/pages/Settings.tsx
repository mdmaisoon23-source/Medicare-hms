import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  PageHeader,
  Card,
  Button,
  Input,
  Label,
  Alert,
  ErrorAlert,
} from "@medi-care/ui";
import { api } from "@/services/api";

export default function Settings() {
  const [form, setForm] = useState({
    hospital_name: "MediCare General Hospital",
    hospital_code: "MCGH",
    email: "admin@medicare.com",
    phone: "+1 234 567 8900",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const res = await api.patch<any>("/hospitals/1", form);
      setMessage("Settings updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage hospital preferences, security and notifications."
        actions={
          <Button
            type="submit"
            form="hospital-settings-form"
            variant="primary"
            isLoading={loading}
          >
            Save changes
          </Button>
        }
      />

      {error && <ErrorAlert message={error} />}
      {message && <Alert variant="success" description={message} />}

      <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-border bg-page p-1">
        <button
          type="button"
          className="rounded-[10px] bg-white px-3 py-1.5 text-sm font-semibold text-primary-dark shadow-soft"
        >
          General
        </button>
        <button
          type="button"
          className="rounded-[10px] px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-navy"
        >
          Security &amp; access
        </button>
        <button
          type="button"
          className="rounded-[10px] px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-navy"
        >
          Notifications
        </button>
        <button
          type="button"
          className="rounded-[10px] px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-navy"
        >
          Billing preferences
        </button>
      </div>

      <form
        id="hospital-settings-form"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Hospital details
              </h2>
              <p className="mt-1 text-sm text-muted">
                These details appear on reports, invoices and staff
                communications.
              </p>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
            <div>
              <Label htmlFor="hospital-name">Hospital name</Label>
              <Input
                id="hospital-name"
                value={form.hospital_name}
                onChange={(e) =>
                  setForm({ ...form, hospital_name: e.target.value })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="hospital-code">Hospital ID</Label>
              <Input
                id="hospital-code"
                value={form.hospital_code}
                onChange={(e) =>
                  setForm({ ...form, hospital_code: e.target.value })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="hospital-email">Contact email</Label>
              <Input
                id="hospital-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="hospital-phone">Phone</Label>
              <Input
                id="hospital-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <Label htmlFor="hospital-address">Address</Label>
              <Input
                id="hospital-address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>
        </Card>

        <Card
          header={
            <h2 className="text-lg font-semibold text-navy">
              Security &amp; notifications
            </h2>
          }
        >
          <div className="divide-y divide-border">
            <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Require two-factor authentication
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  For all staff accessing patient information.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="shrink-0"
              >
                Enabled
              </Button>
            </div>
            <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Session timeout
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  Sign out inactive staff automatically.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="shrink-0"
              >
                15 minutes
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Administrative email alerts
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  Notify administrators about role and security changes.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="shrink-0"
              >
                Enabled
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  );
}
