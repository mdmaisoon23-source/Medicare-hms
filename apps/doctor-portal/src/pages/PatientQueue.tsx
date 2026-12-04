import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Skeleton,
  StatCard,
  StatusBadge,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import {
  ListOrdered,
  RefreshCw,
  UserCheck,
  Users,
} from "lucide-react";
import { api } from "@/services/api";

export default function PatientQueue() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadQueue = async () => {
    setError("");
    try {
      const res = await api.get<any>("/appointments/?status=scheduled");
      setAppointments(res.appointments || []);
    } catch (err: any) {
      setError(err.message || "Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  const checkIn = async (id: string) => {
    setError("");
    setMessage("");
    try {
      await api.patch<any>(`/appointments/${id}`, { status: "checked_in" });
      setMessage("Patient checked in");
      loadQueue();
    } catch (err: any) {
      setError(err.message || "Check-in failed");
    }
  };

  useEffect(() => { loadQueue(); }, []);

  const scheduled = appointments.filter(
    (appointment) => appointment.status === "scheduled",
  ).length;
  const checkedIn = appointments.filter(
    (appointment) => appointment.status === "checked_in",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient queue"
        subtitle="Patients waiting for consultation."
        actions={
          <Button type="button" variant="secondary" onClick={loadQueue}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {message && (
        <Alert
          variant="success"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="In queue"
          value={appointments.length}
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Scheduled"
          value={scheduled}
          icon={<ListOrdered className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Checked in"
          value={checkedIn}
          icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Waiting list</h2>
            <p className="mt-0.5 text-sm text-muted">
              Scheduled appointments awaiting check-in.
            </p>
          </div>
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load queue"
            message={error}
            onRetry={loadQueue}
            onDismiss={() => setError("")}
          />
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No patients in the queue"
            description="Patients with scheduled appointments will appear here."
            icon={<ListOrdered className="h-6 w-6" aria-hidden="true" />}
            action={
              <Button type="button" variant="secondary" onClick={loadQueue}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh
              </Button>
            }
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient ID</TableHead>
                  <TableHead>Doctor ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Token</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {appointments.map((appointment: any) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="font-medium text-navy">
                      {appointment.patient_id || "—"}
                    </TableCell>
                    <TableCell>{appointment.doctor_id || "—"}</TableCell>
                    <TableCell>{appointment.appointment_date || "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={appointment.status || "scheduled"} />
                    </TableCell>
                    <TableCell>{appointment.token_number || "—"}</TableCell>
                    <TableCell className="text-right">
                      {appointment.status === "scheduled" && (
                        <Button
                          type="button"
                          onClick={() => checkIn(appointment.id)}
                          variant="success"
                          size="sm"
                        >
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Check In
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
