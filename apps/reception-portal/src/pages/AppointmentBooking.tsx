import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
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
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Book Appointment</h1>
        <p className="text-gray-600">Schedule a patient appointment with a doctor</p>
      </div>

      {tokenNumber && (
        <Card className="border-green-200 bg-green-50">
          <h3 className="text-green-800 font-medium">Token Number: #{tokenNumber}</h3>
          <p className="text-green-600 text-sm">{message}</p>
        </Card>
      )}

      {message && !tokenNumber && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{message}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Patient ID" value={form.patient_id} onChange={(e) => setForm({...form, patient_id: e.target.value})} required />
          <Input label="Doctor ID" value={form.doctor_id} onChange={(e) => setForm({...form, doctor_id: e.target.value})} required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Appointment Date" type="date" value={form.appointment_date} onChange={(e) => setForm({...form, appointment_date: e.target.value})} required />
          <select value={form.appointment_type} onChange={(e) => setForm({...form, appointment_type: e.target.value})} className="w-full border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="booked">Booked</option>
            <option value="walk_in">Walk-in</option>
          </select>
        </div>
        <Input label="Reason" value={form.reason} onChange={(e) => setForm({...form, reason: e.target.value})} />
        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Book Appointment
        </Button>
      </form>
    </div>
  );
}
