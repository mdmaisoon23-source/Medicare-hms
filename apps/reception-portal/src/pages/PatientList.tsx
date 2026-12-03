import { useState, useEffect } from "react";
import { Card } from "@medi-care/ui";
import { Table, TableHead, TableRow, TableCell } from "@medi-care/ui";
import { api } from "@/services/api";

export default function PatientList() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any>("/patients/").then(res => {
      setPatients(res.patients || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-900">Patient List</h1>
        <p className="text-gray-600">View all registered patients</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {loading ? <Loading /> : (
          patients.length === 0 ? (
            <EmptyState title="No patients" description="No patients found. Register a new patient to get started." />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>UHID</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Gender</TableCell>
                    <TableCell>Blood Group</TableCell>
                  </TableRow>
                </TableHead>
                {patients.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.uhid}</TableCell>
                    <TableCell>{p.first_name} {p.last_name}</TableCell>
                    <TableCell>{p.phone || "-"}</TableCell>
                    <TableCell>{p.gender || "-"}</TableCell>
                    <TableCell>{p.blood_group || "-"}</TableCell>
                  </TableRow>
                ))}
              </Table>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function Loading() {
  return <div className="flex flex-col items-center justify-center py-12 text-gray-500"><p className="text-sm">Loading...</p></div>;
}
function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
    </div>
  );
}
