import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  Timeline,
} from "@medi-care/ui";
import type { TimelineItem } from "@medi-care/ui";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  FlaskConical,
  Receipt,
  Search,
  SlidersHorizontal,
  Stethoscope,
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

function toTime(value?: string) {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function isValidDate(value?: string) {
  if (!value) return false;
  return !Number.isNaN(new Date(value).getTime());
}

type CareEvent = {
  id: string;
  activity: string;
  reference: string;
  date?: string;
  status: string;
  to: string;
};

type CareTimelineSource = {
  id: string;
  kind: string;
  date?: string;
  doctor: string;
  detail: string;
  status: "current" | "done";
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [labOrders, setLabOrders] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      api.get<any>("/appointments/"),
      api.get<any>("/consultations/"),
      api.get<any>("/lab/orders/"),
      api.get<any>("/billing/bills/"),
    ]);

    const readList = (
      result: PromiseSettledResult<any>,
      key: string,
    ): any[] | null => {
      if (result.status !== "fulfilled") return null;
      const value = result.value;
      return Array.isArray(value) ? value : value?.[key] ?? [];
    };

    const appointmentList = readList(results[0], "appointments");
    const consultationList = readList(results[1], "consultations");
    const labOrderList = readList(results[2], "orders");
    const billList = readList(results[3], "bills");

    let failures = 0;

    if (appointmentList === null) {
      failures += 1;
    } else {
      setAppointments(appointmentList);
    }

    if (consultationList === null) {
      failures += 1;
    } else {
      setConsultations(consultationList);
    }

    if (labOrderList === null) {
      failures += 1;
    } else {
      setLabOrders(labOrderList);
    }

    if (billList === null) {
      failures += 1;
    } else {
      setBills(billList);
    }

    if (failures === results.length) {
      setError("Failed to load your health overview. Please try again.");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const upcomingVisits = appointments.filter(
    (appointment: any) =>
      appointment.status === "scheduled" || appointment.status === "booked",
  ).length;
  const newResults = labOrders.filter(
    (order: any) => order.status === "completed",
  ).length;
  const openBills = bills.filter(
    (bill: any) =>
      bill.status !== "paid" || (Number(bill.amount_due) || 0) > 0,
  ).length;

  const last7Days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });

  const activityDates = [
    ...appointments.map((appointment: any) => appointment.appointment_date),
    ...consultations.map(
      (consultation: any) => consultation.consultation_date,
    ),
  ];
  const hasActivity = activityDates.some(isValidDate);

  const dailyData = last7Days.map((date) => {
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const count = activityDates.filter((value) => {
      if (!isValidDate(value)) return false;
      const parsed = new Date(value);
      return parsed >= date && parsed < next;
    }).length;
    return {
      label: date.toLocaleDateString("en-GB", { weekday: "short" }),
      value: count,
    };
  });

  const careSources: CareTimelineSource[] = [
    ...consultations.map((consultation: any) => ({
      id: `consultation-${consultation.id}`,
      kind: "Consultation",
      date: consultation.consultation_date,
      doctor: consultation.doctor_id,
      detail:
        consultation.diagnosis ||
        consultation.symptoms ||
        "Consultation recorded",
      status: "done" as const,
    })),
    ...appointments.map((appointment: any) => ({
      id: `appointment-${appointment.id}`,
      kind: "Appointment",
      date: appointment.appointment_date,
      doctor: appointment.doctor_id,
      detail: appointment.appointment_type || "Appointment",
      status:
        appointment.status === "scheduled" || appointment.status === "booked"
          ? ("current" as const)
          : ("done" as const),
    })),
  ];

  const timelineItems: TimelineItem[] = careSources
    .filter((item) => isValidDate(item.date))
    .sort((a, b) => toTime(b.date) - toTime(a.date))
    .slice(0, 5)
    .map((item) => ({
      title: `${item.kind} with ${item.doctor || "care team"}`,
      time: formatDate(item.date),
      description: item.detail || "Recorded in your care history",
      status: item.status,
    }));

  const careEvents: CareEvent[] = [
    ...appointments.map((appointment: any) => ({
      id: `appointment-${appointment.id}`,
      activity: "Appointment",
      reference: appointment.doctor_id || "—",
      date: appointment.appointment_date,
      status: appointment.status || "scheduled",
      to: "/appointments",
    })),
    ...consultations.map((consultation: any) => ({
      id: `consultation-${consultation.id}`,
      activity: "Consultation",
      reference: consultation.doctor_id || "—",
      date: consultation.consultation_date,
      status: "completed",
      to: "/records",
    })),
    ...labOrders.map((order: any) => ({
      id: `lab-order-${order.id}`,
      activity: "Lab order",
      reference: order.test_id || "—",
      date: order.order_date,
      status: order.status || "ordered",
      to: "/lab-reports",
    })),
    ...bills.map((bill: any) => ({
      id: `bill-${bill.id}`,
      activity: "Bill",
      reference: bill.bill_number || "—",
      date: bill.created_at,
      status: bill.status || "unpaid",
      to: "/bills",
    })),
  ];

  const recentEvents = [...careEvents]
    .sort((a, b) => toTime(b.date) - toTime(a.date))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <HeroBanner
        label="PATIENT PORTAL"
        title="My health overview"
        subtitle="Track upcoming appointments, laboratory results, and bills from one place."
        actionLabel="Book a visit"
        onAction={() => navigate("/appointments")}
      />

      {error && (
        <ErrorAlert
          title="Unable to load health overview"
          message={error}
          onRetry={loadData}
          onDismiss={() => setError("")}
        />
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} variant="card" />
          ))}
        </div>
      ) : (
        !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Upcoming visits"
              value={upcomingVisits}
              icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="New results"
              value={newResults}
              icon={<FlaskConical className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Consultations"
              value={consultations.length}
              icon={<Stethoscope className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Open bills"
              value={openBills}
              icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Health activity
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Activity over the last 7 days
              </p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : !hasActivity ? (
            <EmptyState
              title="No activity yet"
              description="Appointments and consultations from the last 7 days will appear here."
              icon={<Activity className="h-6 w-6" aria-hidden="true" />}
            />
          ) : (
            <LineChart
              data={dailyData}
              height={240}
              color="var(--accent)"
              className="h-60"
            />
          )}
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Care timeline</h2>
              <p className="mt-0.5 text-sm text-muted">
                Your most recent care events
              </p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="row" count={3} />
          ) : timelineItems.length === 0 ? (
            <EmptyState
              title="No care events yet"
              description="Appointments and consultations will appear here as they are recorded."
              icon={<Stethoscope className="h-6 w-6" aria-hidden="true" />}
            />
          ) : (
            <Timeline items={timelineItems} />
          )}
        </Card>
      </div>

      <Card
        className="overflow-hidden"
        header={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Recent care activity
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Appointments, consultations, lab orders, and bills in one list.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" size="sm">
                <Search className="h-4 w-4" aria-hidden="true" />
                Search records
              </Button>
              <Button type="button" variant="secondary" size="sm">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
              </Button>
            </div>
          </div>
        }
        footer={
          !loading && !error && recentEvents.length > 0 ? (
            <p className="text-sm text-muted">
              Showing {recentEvents.length} of {careEvents.length} records
            </p>
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : recentEvents.length === 0 ? (
          <EmptyState
            title="No care activity yet"
            description="Your appointments, consultations, lab orders, and bills will appear here."
            icon={<Activity className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activity</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {recentEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium text-navy">
                      {event.activity}
                    </TableCell>
                    <TableCell>{event.reference}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(event.date)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={event.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        to={event.to}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-dark hover:underline"
                      >
                        View
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Link>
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
