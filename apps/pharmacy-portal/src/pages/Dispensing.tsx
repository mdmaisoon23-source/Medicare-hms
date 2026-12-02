import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

export default function Dispensing() {
  const [form, setForm] = useState({
    patient_id: "",
    prescription_id: "",
    pharmacist_id: "",
    items: [{ medicine_batch_id: "", quantity: "", rate: "" }],
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { medicine_batch_id: "", quantity: "", rate: "" }] });
  };

  const removeItem = (index: number) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("http://localhost:8000/api/v1/pharmacy/dispense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_id: form.patient_id,
          prescription_id: form.prescription_id || undefined,
          pharmacist_id: form.pharmacist_id,
          items: form.items.map((item) => ({
            medicine_batch_id: item.medicine_batch_id,
            quantity: parseInt(item.quantity) || 0,
            rate: parseFloat(item.rate) || 0,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(errorData.detail || "Dispensing failed");
      }

      const result = await response.json();
      setMessage(`Dispensed successfully! Total: ₹${result.total_amount}`);
      setForm({
        patient_id: "",
        prescription_id: "",
        pharmacist_id: "",
        items: [{ medicine_batch_id: "", quantity: "", rate: "" }],
      });
    } catch (err: any) {
      setError(err.message || "Dispensing failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Dispensing</h1>
        <p className="text-gray-600">Dispense medicine against prescriptions</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}
      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Patient ID"
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
            required
          />
          <Input
            label="Prescription ID (optional)"
            value={form.prescription_id}
            onChange={(e) => setForm({ ...form, prescription_id: e.target.value })}
          />
          <Input
            label="Pharmacist ID"
            value={form.pharmacist_id}
            onChange={(e) => setForm({ ...form, pharmacist_id: e.target.value })}
            required
          />
        </div>

        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Medicine Items</h3>
          {form.items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
              <Input
                label="Batch ID"
                value={item.medicine_batch_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    items: form.items.map((i, j) => (j === index ? { ...i, medicine_batch_id: e.target.value } : i)),
                  })
                }
              />
              <Input
                label="Qty"
                type="number"
                value={item.quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    items: form.items.map((i, j) => (j === index ? { ...i, quantity: e.target.value } : i)),
                  })
                }
              />
              <Input
                label="Rate (₹)"
                type="number"
                value={item.rate}
                onChange={(e) =>
                  setForm({
                    ...form,
                    items: form.items.map((i, j) => (j === index ? { ...i, rate: e.target.value } : i)),
                  })
                }
              />
              {form.items.length > 1 && (
                <Button
                  type="button"
                  onClick={() => removeItem(index)}
                  variant="destructive"
                  size="sm"
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
          <Button type="button" onClick={addItem} variant="secondary" size="sm">
            Add Item
          </Button>
        </Card>

        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Dispense Medicine
        </Button>
      </form>
    </div>
  );
}