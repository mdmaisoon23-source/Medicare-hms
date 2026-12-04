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
  CalendarDays,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
} from "lucide-react";
import { api } from "@/services/api";

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  if (!/[T ]\d{1,2}:\d{2}/.test(value)) return "—";
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Appointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAppointments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<any>("/appointments/");
      const list = Array.isArray(res) ? res : res?.appointments ?? [];
      setAppointments(list);
    } catch (err: any) {
      setError(err.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  const bookAppointment = async () => {
    setMessage("Booking feature - please use Reception portal to book appointments");
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const upcoming = appointments.filter(
    (appointment: any) =>
      appointment.status === "scheduled" || appointment.status === "booked",
  ).length;
  const completed = appointments.filter(
    (appointment: any) => appointment.status === "completed",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle="Book and manage your appointments."
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={loadAppointments}
              isLoading={loading}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Refresh
            </Button>
            <Button type="button" variant="primary" onClick={bookAppointment}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Book appointment
            </Button>
          </>
        }
      />

      {message && (
        <Alert
          variant="info"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} variant="card" />
          ))}
        </div>
      ) : (
        !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Booked"
              value={appointments.length}
              icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Upcoming"
              value={upcoming}
              icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Completed"
              value={completed}
              icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">My appointments</h2>
            <p className="mt-0.5 text-sm text-muted">
              Your booked visits and their current status.
            </p>
          </div>
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load appointments"
            message={error}
            onRetry={loadAppointments}
            onDismiss={() => setError("")}
          />
        ) : appointments.length === 0 ? (
          <EmptyState
            title="No appointments yet"
            description="Appointments booked for you will appear here."
            icon={<CalendarDays className="h-6 w-6" aria-hidden="true" />}
            action={
              <Button
                type="button"
                variant="secondary"
                onClick={loadAppointments}
              >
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
                  <TableHead>Doctor ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Visit type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Token</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {appointments.map((appointment: any) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="font-medium text-navy">
                      {appointment.doctor_id || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(appointment.appointment_date)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatTime(appointment.appointment_date)}
                    </TableCell>
                    <TableCell>{appointment.appointment_type || "—"}</TableCell>
                    <TableCell>
                      <StatusBadge status={appointment.status || "scheduled"} />
                    </TableCell>
                    <TableCell>{appointment.token_number || "—"}</TableCell>
                    <TableCell className="text-right">
                      {appointment.status === "scheduled" ||
                      appointment.status === "booked" ? (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={bookAppointment}
                        >
                          Book
                        </Button>
                      ) : (
                        <span className="text-muted">—</span>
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
