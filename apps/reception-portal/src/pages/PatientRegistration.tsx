import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Card,
  DateInput,
  ErrorAlert,
  Input,
  PageHeader,
} from "@medi-care/ui";
import { ArrowLeft, Lock } from "lucide-react";
import { api } from "@/services/api";

export default function PatientRegistration() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: "", last_name: "", phone: "", email: "",
    date_of_birth: "", gender: "", blood_group: "",
    address: "", emergency_contact_name: "", emergency_contact_phone: "",
    allergies: "", chronic_conditions: ""
  });
  const [uhid, setUhid] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<any>("/patients/", form);
      setUhid(res.uhid);
      setMessage("Patient registered successfully!");
    } catch (err: any) {
      setMessage(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient registration"
        subtitle="Create a patient record and capture essential contact details."
        actions={
          <Button
            variant="secondary"
            onClick={() => navigate("/patients/list")}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to directory
          </Button>
        }
      />

      {uhid && (
        <Alert
          variant="success"
          title={`UHID ${uhid} assigned`}
          description={message}
        />
      )}
      {message && !uhid && (
        <ErrorAlert title="Registration failed" message={message} />
      )}

      <form onSubmit={handleSubmit}>
        <Card
          footer={
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">
                A unique UHID is generated when this record is saved.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate("/patients/list")}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={loading}>
                  Register patient
                </Button>
              </div>
            </div>
          }
        >
          <section>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-navy">
                  Personal details
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Required fields are marked with an asterisk.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-dark">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                UHID assigned automatically
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-x-4 md:grid-cols-2">
              <Input
                label="First name"
                value={form.first_name}
                onChange={(e) => setForm({...form, first_name: e.target.value})}
                required
              />
              <Input
                label="Last name"
                value={form.last_name}
                onChange={(e) => setForm({...form, last_name: e.target.value})}
                required
              />
              <DateInput
                label="Date of birth"
                value={form.date_of_birth}
                onChange={(e) => setForm({...form, date_of_birth: e.target.value})}
              />
              <Input
                label="Sex"
                value={form.gender}
                onChange={(e) => setForm({...form, gender: e.target.value})}
              />
              <Input
                label="Blood group"
                value={form.blood_group}
                onChange={(e) => setForm({...form, blood_group: e.target.value})}
              />
              <Input
                label="Mobile number"
                value={form.phone}
                onChange={(e) => setForm({...form, phone: e.target.value})}
                required
              />
              <Input
                label="Email address"
                type="email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
              />
              <Input
                label="Street address"
                value={form.address}
                onChange={(e) => setForm({...form, address: e.target.value})}
              />
            </div>
          </section>

          <section className="mt-6 border-t border-border pt-6">
            <h2 className="text-lg font-semibold text-navy">Allergies</h2>
            <div className="mt-5 grid grid-cols-1 gap-x-4 md:grid-cols-2">
              <Input
                label="Allergy details"
                value={form.allergies}
                onChange={(e) => setForm({...form, allergies: e.target.value})}
              />
              <Input
                label="Chronic conditions"
                value={form.chronic_conditions}
                onChange={(e) => setForm({...form, chronic_conditions: e.target.value})}
              />
            </div>
          </section>

          <section className="mt-6 border-t border-border pt-6">
            <h2 className="text-lg font-semibold text-navy">Emergency contact</h2>
            <div className="mt-5 grid grid-cols-1 gap-x-4 md:grid-cols-2">
              <Input
                label="Contact name"
                value={form.emergency_contact_name}
                onChange={(e) => setForm({...form, emergency_contact_name: e.target.value})}
              />
              <Input
                label="Contact phone"
                value={form.emergency_contact_phone}
                onChange={(e) => setForm({...form, emergency_contact_phone: e.target.value})}
              />
            </div>
          </section>
        </Card>
      </form>
    </div>
  );
}
