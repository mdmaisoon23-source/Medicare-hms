import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { Badge } from "@medi-care/ui";
import { api } from "@/services/api";

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPatient();
  }, [id]);

  const loadPatient = async () => {
    try {
      const res = await api.get<any>(`/patients/${id}`);
      setPatient(res);
    } catch (err: any) {
      setError(err.message || "Failed to load patient");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin h-8 w-8 rounded-full border-4 border-indigo-200 border-t-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Card className="w-full max-w-md p-6">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
          <Button onClick={() => window.history.back()} className="mt-4">
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Card className="w-full max-w-md p-6 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Patient Not Found</h2>
          <p className="text-gray-600">The patient you're looking for doesn't exist.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Patient Profile</h1>
        <p className="text-gray-600">UHID: {patient.uhid}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Personal Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Name</span>
              <span className="text-gray-900">{patient.first_name} {patient.last_name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Date of Birth</span>
              <span className="text-gray-900">{patient.date_of_birth || "-"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Gender</span>
              <span className="text-gray-900">{patient.gender || "-"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Blood Group</span>
              <span className="text-gray-900">{patient.blood_group || "-"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Phone</span>
              <span className="text-gray-900">{patient.phone || "-"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Address</span>
              <span className="text-gray-900">{patient.address || "-"}</span>
            </div>
          </div>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Emergency Contact</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Name</span>
              <span className="text-gray-900">{patient.emergency_contact_name || "-"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Phone</span>
              <span className="text-gray-900">{patient.emergency_contact_phone || "-"}</span>
            </div>
          </div>
        </Card>
        <Card>
          <h3 className="text-sm font-medium text-gray-500 mb-4">Medical Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Allergies</span>
              <span className="text-gray-900">{patient.allergies || "None reported"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Chronic Conditions</span>
              <span className="text-gray-900">{patient.chronic_conditions || "None reported"}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
