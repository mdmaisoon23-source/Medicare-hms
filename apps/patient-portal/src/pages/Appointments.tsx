import { useState, useEffect } from "react";
import { Button } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";

export default function Appointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadAppointments = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/appointments/");
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  const bookAppointment = async () => {
    // This would open a booking form - simplified for now
    setMessage("Booking feature - please use Reception portal to book appointments");
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">My Appointments</h1>
        <p className="text-gray-600">Book and manage appointments</p>
      </div>

      {message && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded text-blue-600 text-sm">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <Button onClick={bookAppointment} variant="default">
            Book New Appointment
          </Button>
        </div>

        {loading ? (
          <div className="p-4">Loading...</div>
        ) : appointments.length === 0 ? (
          <p className="text-gray-500">No appointments found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Doctor ID</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Date</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Status</th>
                  <th className="py-3 px-4 text-left font-medium text-gray-600">Token</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a: any) => (
                  <tr key={a.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-900">{a.doctor_id}</td>
                    <td className="py-3 px-4 text-gray-900">{a.appointment_date}</td>
                    <td className="py-3 px-4">
                      <Badge variant={a.status === "completed" ? "success" : "info"}>
                        {a.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-900">{a.token_number || "--"}</td>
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