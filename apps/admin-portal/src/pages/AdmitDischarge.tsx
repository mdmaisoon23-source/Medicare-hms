import { useState } from "react";
import {
  Button,
  Input,
  Card,
  PageHeader,
  ErrorAlert,
  Alert,
} from "@medi-care/ui";

export default function AdmitDischarge() {
  const [form, setForm] = useState({
    patient_id: "", bed_id: "", admitted_by: "", diagnosis: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("http://localhost:8000/api/v1/admissions/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: form.patient_id,
          bed_id: form.bed_id || undefined,
          admitted_by: form.admitted_by || undefined,
          diagnosis: form.diagnosis || undefined,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(errorData.detail || "Admission failed");
      }
      const result = await response.json();
      setMessage(`Patient admitted! Status: ${result.status}`);
      setForm({ patient_id: "", bed_id: "", admitted_by: "", diagnosis: "" });
    } catch (err: any) {
      setError(err.message || "Admission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admit / discharge patient"
        subtitle="Admit a patient to a bed or record discharge."
      />

      {error && (
        <ErrorAlert message={error} title="Could not admit patient" />
      )}

      {message && (
        <Alert variant="success" title="Patient admitted" description={message} />
      )}

      <form onSubmit={handleAdmit}>
        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Admission details</h2>
              <p className="mt-1 text-sm text-muted">
                Enter the patient and bed details to record an admission.
              </p>
            </div>
          }
          footer={
            <div className="flex justify-end">
              <Button type="submit" variant="primary" isLoading={loading}>
                Admit patient
              </Button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Patient ID" value={form.patient_id} onChange={(e) => setForm({...form, patient_id: e.target.value})} required />
              <Input label="Bed ID (optional)" value={form.bed_id} onChange={(e) => setForm({...form, bed_id: e.target.value})} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Admitted By (Staff ID)" value={form.admitted_by} onChange={(e) => setForm({...form, admitted_by: e.target.value})} />
            </div>
            <Input label="Diagnosis" value={form.diagnosis} onChange={(e) => setForm({...form, diagnosis: e.target.value})} />
          </div>
        </Card>
      </form>
    </div>
  );
}
