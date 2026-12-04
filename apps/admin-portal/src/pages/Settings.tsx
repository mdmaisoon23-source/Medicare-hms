import { useState } from "react";
import { Card } from "@medi-care/ui";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { api } from "@/services/api";

export default function Settings() {
  const [form, setForm] = useState({
    hospital_name: "MediCare General Hospital",
    hospital_code: "MCGH",
    email: "admin@medicare.com",
    phone: "+1 234 567 8900",
    address: "",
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
      const res = await api.patch<any>("/hospitals/1", form);
      setMessage("Settings updated successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Configure hospital settings</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded text-red-600 text-sm">{error}</div>
      )}
      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Hospital Name</label>
              <Input
                value={form.hospital_name}
                onChange={(e) => setForm({ ...form, hospital_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Hospital Code</label>
              <Input
                value={form.hospital_code}
                onChange={(e) => setForm({ ...form, hospital_code: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>
          <Button type="submit" variant="default" className="w-full" isLoading={loading}>
            Save Settings
          </Button>
        </form>
      </Card>
    </div>
  );
}
