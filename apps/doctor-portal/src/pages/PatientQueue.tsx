import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { api } from "@/services/api";

export default function PatientQueue() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadQueue = async () => {
    try {
      const res = await api.get<any>("/appointments/?status=scheduled");
      setAppointments(res.appointments || []);
    } catch (err: any) {
      setMessage(err.message || "Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  const checkIn = async (id: string) => {
    try {
      await api.patch<any>(`/appointments/${id}`, { status: "checked_in" });
      setMessage("Patient checked in");
      loadQueue();
    } catch (err: any) {
      setMessage(err.message || "Check-in failed");
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Patient Queue</h1>
        <p className="text-gray-600">View patients waiting for consultation</p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 border border-green-200 rounded text-green-600 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? (
          <div className="p-4">Loading...</div>
        ) : appointments.length === 0 ? (
          <p className="text-gray-500">No patients in queue</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Patient ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Doctor ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Date</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Token</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a: any) => (
                  <tr key={a.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{a.patient_id}</td>
                    <td className="py-3 px-4 text-gray-900">{a.doctor_id}</td>
                    <td className="py-3 px-4 text-gray-900">{a.appointment_date}</td>
                    <td className="py-3 px-4">
                      <Badge variant={a.status === "checked_in" ? "success" : "info"}>
                        {a.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-900">{a.token_number || "--"}</td>
                    <td className="py-3 px-4">
                      {a.status === "scheduled" && (
                        <Button
                          onClick={() => checkIn(a.id)}
                          variant="success"
                          size="sm"
                        >
                          Check In
                        </Button>
                      )}
                    </td>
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