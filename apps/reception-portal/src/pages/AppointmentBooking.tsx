import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  DateInput,
  ErrorAlert,
  Input,
  PageHeader,
  Select,
} from "@medi-care/ui";
import { Plus } from "lucide-react";
import { api } from "@/services/api";

export default function AppointmentBooking() {
  const [form, setForm] = useState({
    patient_id: "", doctor_id: "", appointment_date: "",
    appointment_type: "booked", reason: ""
  });
  const [tokenNumber, setTokenNumber] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<any>("/appointments/", form);
      setTokenNumber(res.token_number);
      setMessage("Appointment booked successfully!");
    } catch (err: any) {
      setMessage(err.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle="Manage doctor schedules, bookings and walk-in visits."
        actions={
          <>
            <Button type="button" variant="secondary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add walk-in
            </Button>
            <Button type="button" variant="primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New appointment
            </Button>
          </>
        }
      />

      {tokenNumber && (
        <Alert
          variant="success"
          title={`Token Number: #${tokenNumber}`}
          description={message}
        />
      )}

      {message && !tokenNumber && (
        <ErrorAlert title="Booking failed" message={message} />
      )}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Patient and provider
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Assign the visit to a patient and doctor.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
              <Input
                label="Patient ID"
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                required
              />
              <Input
                label="Doctor ID"
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                required
              />
            </div>
          </section>

          <div className="border-t border-border" />

          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-navy">Schedule</h2>
              <p className="mt-0.5 text-sm text-muted">
                Choose the appointment date and visit type.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
              <DateInput
                label="Appointment date"
                value={form.appointment_date}
                onChange={(e) =>
                  setForm({ ...form, appointment_date: e.target.value })
                }
                required
              />
              <Select
                label="Appointment type"
                value={form.appointment_type}
                onChange={(e) =>
                  setForm({ ...form, appointment_type: e.target.value })
                }
              >
                <option value="booked">Booked</option>
                <option value="walk_in">Walk-in</option>
              </Select>
            </div>
          </section>

          <div className="border-t border-border" />

          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-navy">Visit details</h2>
              <p className="mt-0.5 text-sm text-muted">
                Add context for the care team.
              </p>
            </div>
            <Input
              label="Reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            />
          </section>

          <div className="flex justify-end border-t border-border pt-6">
            <Button type="submit" variant="primary" isLoading={loading}>
              Book Appointment
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
