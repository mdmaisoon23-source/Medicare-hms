import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

export default function AdmitDischarge() {
  const [form, setForm] = useState({
    patient_id: "",
    bed_id: "",
    admitted_by: "",
    diagnosis: "",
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
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Admit / Discharge Patient</h1>
        <p className="text-gray-600">Admit a patient to a bed or record discharge</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}
      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <form onSubmit={handleAdmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Patient ID"
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
            required
          />
          <Input
            label="Bed ID (optional)"
            value={form.bed_id}
            onChange={(e) => setForm({ ...form, bed_id: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Admitted By (Staff ID)"
            value={form.admitted_by}
            onChange={(e) => setForm({ ...form, admitted_by: e.target.value })}
          />
        </div>
        <Input
          label="Diagnosis"
          value={form.diagnosis}
          onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
        />
        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Admit Patient
        </Button>
      </form>
    </div>
  );
}