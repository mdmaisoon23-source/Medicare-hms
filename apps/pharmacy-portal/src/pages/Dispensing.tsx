import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Input,
  PageHeader,
} from "@medi-care/ui";
import { Plus, Pill, Trash2 } from "lucide-react";

export default function Dispensing() {
  const [form, setForm] = useState({
    patient_id: "", prescription_id: "", pharmacist_id: "",
    items: [{ medicine_batch_id: "", quantity: "", rate: "" }]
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
      setForm({ patient_id: "", prescription_id: "", pharmacist_id: "", items: [{ medicine_batch_id: "", quantity: "", rate: "" }] });
    } catch (err: any) {
      setError(err.message || "Dispensing failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispensing"
        subtitle="Dispense medicine against prescriptions."
      />

      {error && (
        <Alert
          variant="error"
          title="Dispensing failed"
          description={error}
          onDismiss={() => setError("")}
        />
      )}
      {message && (
        <Alert
          variant="success"
          title="Dispensed successfully"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Patient &amp; pharmacist
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Identify the patient and the pharmacist completing this dispense.
              </p>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3">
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
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Medicine items</h2>
              <p className="mt-0.5 text-sm text-muted">
                Add each batch, quantity, and rate being dispensed.
              </p>
            </div>
          }
        >
          <div className="space-y-4">
            {form.items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
              >
                <Input
                  label="Batch ID"
                  value={item.medicine_batch_id}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      items: form.items.map((i, j) =>
                        j === index ? { ...i, medicine_batch_id: e.target.value } : i,
                      ),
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
                      items: form.items.map((i, j) =>
                        j === index ? { ...i, quantity: e.target.value } : i,
                      ),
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
                      items: form.items.map((i, j) =>
                        j === index ? { ...i, rate: e.target.value } : i,
                      ),
                    })
                  }
                />
                {form.items.length > 1 && (
                  <div className="mb-4 flex items-start lg:pt-[26px]">
                    <Button
                      type="button"
                      onClick={() => removeItem(index)}
                      variant="destructive"
                      size="sm"
                      className="w-full lg:w-auto"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <Button
            type="button"
            onClick={addItem}
            variant="secondary"
            size="sm"
            className="mt-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add item
          </Button>
        </Card>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          isLoading={loading}
        >
          <Pill className="h-4 w-4" aria-hidden="true" />
          Dispense medicine
        </Button>
      </form>
    </div>
  );
}
