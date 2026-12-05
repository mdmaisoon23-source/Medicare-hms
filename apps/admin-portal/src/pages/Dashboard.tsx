import { useState, useEffect } from "react";
import {
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  HeroBanner,
  LineChart,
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
  Clock,
  DollarSign,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { api } from "@/services/api";

interface Stat {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
}

const statIcons = [Users, CalendarDays, Clock, DollarSign];

const formatCurrency = (value: number) => {
  const amount = Number(value) || 0;
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
};

const toDateKey = (value?: string | Date) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const displayDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const lastSevenDays = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - (6 - index),
    );
    return {
      key: toDateKey(date),
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
    };
  });
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [chartData, setChartData] = useState<{ label: string; value: number }[]>(
    [],
  );
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [
        patientsRes,
        appointmentsRes,
        consultationsRes,
        billsRes,
        admissionsRes,
      ] = await Promise.all([
        api.get<any>("/patients/"),
        api.get<any>("/appointments/"),
        api.get<any>("/consultations/"),
        api.get<any>("/billing/bills/"),
        api.get<any>("/admissions/"),
      ]);

      const patients = Array.isArray(patientsRes)
        ? patientsRes
        : patientsRes.patients ?? [];
      const appointments = appointmentsRes.appointments ?? [];
      const consultations = consultationsRes.consultations ?? [];
      const bills = billsRes.bills ?? [];
      const admissions = admissionsRes.admissions ?? [];

      const todayKey = toDateKey(new Date());
      const totalPatients = patientsRes.total ?? patients.length;
      const todaysAppointments = appointments.filter(
        (appointment: any) => appointment.appointment_date === todayKey,
      ).length;
      const pendingConsultations =
        consultationsRes.total ?? consultations.length;
      const revenueToday = bills
        .filter((bill: any) => toDateKey(bill.created_at) === todayKey)
        .reduce(
          (sum: number, bill: any) => sum + Number(bill.amount_paid || 0),
          0,
        );

      setStats([
        { title: "Total Patients", value: totalPatients },
        { title: "Today's Appointments", value: todaysAppointments },
        { title: "Pending Consultations", value: pendingConsultations },
        { title: "Revenue Today", value: formatCurrency(revenueToday) },
      ]);

      const days = lastSevenDays();
      const counts = new Map<string, number>();
      days.forEach((day) => counts.set(day.key, 0));
      patients.forEach((patient: any) => {
        const key = toDateKey(patient.created_at);
        if (counts.has(key)) {
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      });
      setChartData(
        days.map((day) => ({
          label: day.label,
          value: counts.get(day.key) ?? 0,
        })),
      );

      const patientsById = new Map(
        patients.map((patient: any) => [patient.id, patient]),
      );
      const recentAdmissions = [...admissions]
        .sort((a: any, b: any) => {
          const aDate = new Date(
            a.admission_date ?? a.created_at ?? 0,
          ).getTime();
          const bDate = new Date(
            b.admission_date ?? b.created_at ?? 0,
          ).getTime();
          return bDate - aDate;
        })
        .slice(0, 5)
        .map((admission: any) => {
          const patient: any = patientsById.get(admission.patient_id);
          const name = patient
            ? `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.trim()
            : "";
          return {
            id: admission.id,
            name: name || admission.patient_id,
            uhid: patient?.uhid ?? "-",
            department: "-",
            admitted_at: admission.admission_date ?? admission.created_at,
            status: admission.status,
          };
        });
      setRecentPatients(recentAdmissions);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard stats");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <HeroBanner
        label="ADMIN PORTAL"
        title="Hospital overview"
        subtitle="Track patient flow, capacity, and daily hospital operations."
        actionLabel="Export report"
      />

      {error && (
        <ErrorAlert
          title="Unable to load dashboard"
          message={error}
          onRetry={loadStats}
        />
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-border bg-white p-5 shadow-soft sm:p-6"
              >
                <Skeleton variant="text" lines={3} />
              </div>
            ))
          : stats.map((stat, index) => {
              const Icon = statIcons[index] ?? Users;
              return (
                <StatCard
                  key={index}
                  {...stat}
                  icon={<Icon className="h-5 w-5" aria-hidden="true" />}
                />
              );
            })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          header={
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-navy">Patient flow</h2>
                <p className="mt-0.5 text-sm text-muted">
                  Activity over the last 7 days
                </p>
              </div>
              <Button variant="outline" size="sm">
                Last 7 days
              </Button>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : (
            <LineChart data={chartData} height={260} />
          )}
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Bed capacity</h2>
              <p className="mt-0.5 text-sm text-muted">Current snapshot</p>
            </div>
          }
        >
          <EmptyState
            title="No capacity data yet"
            description="Bed occupancy will appear here once capacity data is available."
          />
        </Card>
      </div>

      <Card
        className="overflow-hidden p-0"
        header={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-navy">Recent admissions</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm">
                <Search className="h-4 w-4" aria-hidden="true" />
                Search records
              </Button>
              <Button variant="outline" size="sm">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
              </Button>
            </div>
          </div>
        }
      >
        {loading ? (
          <div className="p-5 sm:p-6">
            <Skeleton variant="row" count={4} />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Admitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {recentPatients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-2">
                    <EmptyState
                      title="No recent admissions"
                      description="Admissions recorded today will appear here."
                    />
                  </TableCell>
                </TableRow>
              ) : (
                recentPatients.map((patient: any) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <p className="font-semibold text-navy">
                        {patient.name ||
                          `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.trim() ||
                          "-"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {patient.uhid || "-"}
                      </p>
                    </TableCell>
                    <TableCell>
                      {patient.department?.name ||
                        patient.department ||
                        "-"}
                    </TableCell>
                    <TableCell>
                      {displayDate(patient.admitted_at || patient.created_at)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={patient.status || "unknown"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        type="button"
                        aria-label="Admission actions"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-page hover:text-navy"
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
