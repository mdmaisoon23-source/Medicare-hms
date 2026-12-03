import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { api } from "@/services/api";

export default function EMR() {
  const [form, setForm] = useState({
    patient_id: "", vitals: "", symptoms: "", diagnosis: "", notes: "", follow_up_date: ""
  });
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadConsultations = async () => {
    try {
      const res = await api.get<any>("/consultations/");
      setConsultations(res.consultations || []);
    } catch (err: any) {
      setError(err.message || "Failed to load consultations");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.post<any>("/consultations/", {
        patient_id: form.patient_id,
        vitals: form.vitals,
        symptoms: form.symptoms,
        diagnosis: form.diagnosis,
        notes: form.notes,
        follow_up_date: form.follow_up_date || undefined,
      });
      setMessage("Consultation saved successfully!");
      setForm({ patient_id: "", vitals: "", symptoms: "", diagnosis: "", notes: "", follow_up_date: "" });
      loadConsultations();
    } catch (err: any) {
      setError(err.message || "Failed to save consultation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Consultation / EMR</h1>
        <p className="text-gray-600">Record patient vitals, symptoms, diagnosis, and notes</p>
      </div>
      {error && <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>}
      {message && <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Patient ID" value={form.patient_id} onChange={(e) => setForm({...form, patient_id: e.target.value})} required />
          <Input label="Follow-up Date" type="date" value={form.follow_up_date} onChange={(e) => setForm({...form, follow_up_date: e.target.value})} />
        </div>
        <Input label="Vitals (BP, Pulse, Temp, etc.)" value={form.vitals} onChange={(e) => setForm({...form, vitals: e.target.value})} />
        <Input label="Symptoms" value={form.symptoms} onChange={(e) => setForm({...form, symptoms: e.target.value})} />
        <Input label="Diagnosis" value={form.diagnosis} onChange={(e) => setForm({...form, diagnosis: e.target.value})} />
        <Input label="Notes" value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Save Consultation
        </Button>
      </form>
    </div>
  );
}
