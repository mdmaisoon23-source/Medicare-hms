import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";

export default function MedicalRecords() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadRecords = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/consultations/");
      if (res.ok) {
        const data = await res.json();
        setConsultations(data.consultations || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Medical Records</h1>
        <p className="text-gray-600">View your medical history and consultations</p>
      </div>

      {message && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : consultations.length === 0 ? (
          <p className="text-gray-500">No medical records found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Doctor ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Date</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Symptoms</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Diagnosis</th>
                </tr>
              </thead>
              <tbody>
                {consultations.map((c: any) => (
                  <tr key={c.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{c.doctor_id}</td>
                    <td className="py-3 px-4 text-gray-900">{c.consultation_date}</td>
                    <td className="py-3 px-4 text-gray-900">{c.symptoms || "-"}</td>
                    <td className="py-3 px-4 text-gray-900">{c.diagnosis || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}