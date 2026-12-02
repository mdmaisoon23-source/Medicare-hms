import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

export default function EMR() {
  const [form, setForm] = useState({
    patient_id: "", vitals: "", symptoms: "", diagnosis: "", notes: ""
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Consultation / EMR</h1>
      <p className="text-gray-600">Record patient vitals, symptoms, diagnosis, and notes</p>
      <form className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Patient ID" value={form.patient_id} onChange={(e) => setForm({...form, patient_id: e.target.value})} required />
        </div>
        <Input label="Vitals (BP, Pulse, Temp, etc.)" value={form.vitals} onChange={(e) => setForm({...form, vitals: e.target.value})} />
        <Input label="Symptoms" value={form.symptoms} onChange={(e) => setForm({...form, symptoms: e.target.value})} />
        <Input label="Diagnosis" value={form.diagnosis} onChange={(e) => setForm({...form, diagnosis: e.target.value})} />
        <Input label="Notes" value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
        <Button type="button" variant="default" className="w-full">Save Consultation</Button>
      </form>
    </div>
  );
}
