import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { api } from "@/services/api";

export default function MedicineMaster() {
  const [form, setForm] = useState({
    name: "",
    generic_name: "",
    category: "",
    strength: "",
    form: "",
    hsn_code: "",
  });
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadMedicines = async () => {
    try {
      const res = await api.get<any>("/pharmacy/medicines/");
      setMedicines(res.medicines || []);
    } catch (err: any) {
      setError(err.message || "Failed to load medicines");
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.post<any>("/pharmacy/medicines/", form);
      setMessage("Medicine added successfully!");
      setForm({ name: "", generic_name: "", category: "", strength: "", form: "", hsn_code: "" });
      loadMedicines();
    } catch (err: any) {
      setError(err.message || "Failed to add medicine");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Medicine Master</h1>
        <p className="text-gray-600">Manage medicine catalog</p>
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
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Generic Name"
            value={form.generic_name}
            onChange={(e) => setForm({ ...form, generic_name: e.target.value })}
          />
          <Input
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Strength"
            value={form.strength}
            onChange={(e) => setForm({ ...form, strength: e.target.value })}
          />
          <Input
            label="Form"
            value={form.form}
            onChange={(e) => setForm({ ...form, form: e.target.value })}
          />
          <Input
            label="HSN Code"
            value={form.hsn_code}
            onChange={(e) => setForm({ ...form, hsn_code: e.target.value })}
          />
        </div>
        <Button type="submit" variant="default" className="w-full" isLoading={loading}>
          Add Medicine
        </Button>
      </form>

      <Card>
        <h3 className="text-sm font-medium text-gray-500 mb-4">Medicine Catalog</h3>
        {medicines.length === 0 ? (
          <p className="text-sm text-gray-500">No medicines in catalog</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Name</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Generic</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Category</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Strength</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Form</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((m: any) => (
                  <tr key={m.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{m.name}</td>
                    <td className="py-3 px-4 text-gray-900">{m.generic_name || "-"}</td>
                    <td className="py-3 px-4 text-gray-900">{m.category || "-"}</td>
                    <td className="py-3 px-4 text-gray-900">{m.strength || "-"}</td>
                    <td className="py-3 px-4 text-gray-900">{m.form || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}