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
import { ArrowLeft, UserPlus } from "lucide-react";
import { api } from "@/services/api";

const emptyForm = {
  first_name: "",
  last_name: "",
  date_of_birth: "",
  gender: "",
  blood_group: "",
  phone: "",
  address: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  allergies: "",
  chronic_conditions: "",
};

export default function RegisterPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...emptyForm });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const payload = Object.fromEntries(
        Object.entries(form).filter(([, value]) => value !== ""),
      );
      await api.post<any>("/patients/", payload);
      setMessage("Patient registered successfully!");
      setForm({ ...emptyForm });
      setTimeout(() => navigate("/patients"), 1200);
    } catch (err: any) {
      setError(err.message || "Failed to register patient");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Register patient"
        subtitle="Create a patient record and capture essential contact details."
        actions={
          <Button variant="secondary" onClick={() => navigate("/patients")}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to patients
          </Button>
        }
      />

      {error && (
        <ErrorAlert
          title="Unable to register patient"
          message={error}
        />
      )}
      {message && (
        <Alert
          variant="success"
          title="Patient registered"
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
                <Label htmlFor="register-patient-first-name" required>
                  First name
                </Label>
                <Input
                  id="register-patient-first-name"
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({ ...form, first_name: e.target.value })
                  }
                  placeholder="Jane"
                  required
                />
              </div>
              <div>
                <Label htmlFor="register-patient-last-name" required>
                  Last name
                </Label>
                <Input
                  id="register-patient-last-name"
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({ ...form, last_name: e.target.value })
                  }
                  placeholder="Doe"
                  required
                />
              </div>
              <div>
                <Label htmlFor="register-patient-dob">Date of birth</Label>
                <Input
                  id="register-patient-dob"
                  type="date"
                  value={form.date_of_birth}
                  onChange={(e) =>
                    setForm({ ...form, date_of_birth: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="register-patient-gender">Gender</Label>
                <Select
                  id="register-patient-gender"
                  value={form.gender}
                  onChange={(e) =>
                    setForm({ ...form, gender: e.target.value })
                  }
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="register-patient-blood-group">Blood group</Label>
                <Input
                  id="register-patient-blood-group"
                  value={form.blood_group}
                  onChange={(e) =>
                    setForm({ ...form, blood_group: e.target.value })
                  }
                  placeholder="O+"
                />
              </div>
              <div>
                <Label htmlFor="register-patient-phone">Phone</Label>
                <Input
                  id="register-patient-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="register-patient-address">Address</Label>
                <Input
                  id="register-patient-address"
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  placeholder="Street address"
                />
              </div>
            </div>
          </section>

          <div className="border-t border-border" />

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Medical details
              </h2>
              <p className="mt-1 text-sm text-muted">
                Capture allergies and ongoing conditions for the care team.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <div>
                <Label htmlFor="register-patient-allergies">Allergies</Label>
                <Input
                  id="register-patient-allergies"
                  value={form.allergies}
                  onChange={(e) =>
                    setForm({ ...form, allergies: e.target.value })
                  }
                  placeholder="Penicillin, peanuts..."
                />
              </div>
              <div>
                <Label htmlFor="register-patient-chronic">
                  Chronic conditions
                </Label>
                <Input
                  id="register-patient-chronic"
                  value={form.chronic_conditions}
                  onChange={(e) =>
                    setForm({ ...form, chronic_conditions: e.target.value })
                  }
                  placeholder="Asthma, diabetes..."
                />
              </div>
            </div>
          </section>

          <div className="border-t border-border" />

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Emergency contact
              </h2>
              <p className="mt-1 text-sm text-muted">
                Who should we contact in an emergency?
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <div>
                <Label htmlFor="register-patient-emergency-name">
                  Contact name
                </Label>
                <Input
                  id="register-patient-emergency-name"
                  value={form.emergency_contact_name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      emergency_contact_name: e.target.value,
                    })
                  }
                  placeholder="John Doe"
                />
              </div>
              <div>
                <Label htmlFor="register-patient-emergency-phone">
                  Contact phone
                </Label>
                <Input
                  id="register-patient-emergency-phone"
                  type="tel"
                  value={form.emergency_contact_phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      emergency_contact_phone: e.target.value,
                    })
                  }
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/patients")}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={loading}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Register patient
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
