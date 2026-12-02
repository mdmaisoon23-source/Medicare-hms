import { useState } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

export default function ResultEntry() {
  const [form, setForm] = useState({
    order_id: "",
    result_value: "",
    verified_by: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(
        `http://localhost:8000/api/v1/lab/orders/${form.order_id}/result`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            result_value: form.result_value,
            verified_by: form.verified_by,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(errorData.detail || "Failed to enter result");
      }

      const result = await response.json();
      setMessage(`Result entered! Status: ${result.status}`);
      setForm({ order_id: "", result_value: "", verified_by: "" });
    } catch (err: any) {
      setError(err.message || "Failed to enter result");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Result Entry</h1>
        <p className="text-gray-600">Enter and verify lab results</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}
      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Lab Order ID"
            value={form.order_id}
            onChange={(e) => setForm({ ...form, order_id: e.target.value })}
            required
          />
          <Input
            label="Verified By (Lab Tech ID)"
            value={form.verified_by}
            onChange={(e) => setForm({ ...form, verified_by: e.target.value })}
            required
          />
        </div>
        <Input
          label="Result Value"
          value={form.result_value}
          onChange={(e) => setForm({ ...form, result_value: e.target.value })}
          required
        />
        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Enter Result
        </Button>
      </form>
    </div>
  );
}