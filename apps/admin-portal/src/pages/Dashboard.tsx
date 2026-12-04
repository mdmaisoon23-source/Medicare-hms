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

interface Stat {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
}

const activityData = [12, 19, 15, 25, 22, 30, 28];
const activityLabels = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"];
const statIcons = [Users, CalendarDays, Clock, DollarSign];

export default function Dashboard() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Mock data - in production this comes from API
      const mockStats: Stat[] = [
        { title: "Total Patients", value: "1,247", change: "+12 from last week", changeType: "positive" },
        { title: "Today's Appointments", value: "34", change: "+5 from yesterday", changeType: "positive" },
        { title: "Pending Consultations", value: "8", change: "-2 from yesterday", changeType: "negative" },
        { title: "Revenue Today", value: "$4,850", change: "+12% from last week", changeType: "positive" },
      ];
      setStats(mockStats);
    } catch (err: any) {
      setError(err.message || "Failed to load stats");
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
            <LineChart
              data={activityData.map((value, index) => ({
                label: activityLabels[index],
                value,
              }))}
              height={260}
            />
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
                      {patient.admitted_at || patient.created_at || "-"}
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
