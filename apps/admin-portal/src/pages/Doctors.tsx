import { useState, useEffect } from "react";
import {
  Card,
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  Skeleton,
  ErrorAlert,
  EmptyState,
  PageHeader,
} from "@medi-care/ui";
import { Stethoscope } from "lucide-react";
import { api } from "@/services/api";

export default function Doctors() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadDoctors = async () => {
    try {
      const res = await api.get<any>("/users/?role=doctor");
      setDoctors(res.users || []);
    } catch (err: any) {
      setMessage(err.message || "Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDoctors(); }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctors"
        subtitle="Manage doctors and departments."
      />

      {message && (
        <ErrorAlert
          message={message}
          title="Unable to load doctors"
          onRetry={loadDoctors}
        />
      )}

      <Card
        header={<h2 className="text-lg font-semibold text-navy">Doctors</h2>}
      >
        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : doctors.length === 0 ? (
          <EmptyState
            title="No doctors found"
            description="Doctors added to your hospital will appear here."
            icon={<Stethoscope className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Fee</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {doctors.map((d: any) => (
                <TableRow key={d.id}>
                  <TableCell className="font-semibold text-navy">
                    {d.full_name}
                  </TableCell>
                  <TableCell className="text-muted">{d.email}</TableCell>
                  <TableCell className="text-slate">General Medicine</TableCell>
                  <TableCell className="text-slate">₹500</TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
