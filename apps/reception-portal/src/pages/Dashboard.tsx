import { useEffect, useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  HeroBanner,
  Skeleton,
  StatCard,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import {
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Clock,
  Search,
  SlidersHorizontal,
  Timer,
  UserCheck,
  Users,
} from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  return (
    <div className="space-y-6">
      <HeroBanner
        label="RECEPTION PORTAL"
        title="Front desk overview"
        subtitle="Manage arrivals, appointments, and the check-in queue."
        actionLabel="New appointment"
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} variant="card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Appointments"
            value={stats.appointments || 0}
            icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Checked in"
            value={stats.checked_in || 0}
            icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Waiting now"
            value={stats.waiting || 0}
            icon={<Clock className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Avg wait"
            value={stats.avg_wait || 0}
            icon={<Timer className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Arrival activity</h2>
              <p className="mt-0.5 text-sm text-muted">
                Activity over the last 7 days
              </p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : (
            <EmptyState
              title="No activity yet"
              description="Arrival activity will appear here once patients begin checking in."
              icon={<ClipboardList className="h-6 w-6" aria-hidden="true" />}
            />
          )}
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Check-in queue</h2>
              <p className="mt-0.5 text-sm text-muted">Current snapshot</p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : (
            <EmptyState
              title="No activity yet"
              description="The queue breakdown will appear here when patients check in."
              icon={<Users className="h-6 w-6" aria-hidden="true" />}
            />
          )}
        </Card>
      </div>

      <Card
        className="overflow-hidden"
        header={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Upcoming appointments
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Scheduled visits for today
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
      >
        <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Appointment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="p-0">
                  <EmptyState
                    title="No upcoming appointments"
                    description="Appointments scheduled for today will appear in this list."
                    icon={
                      <CalendarClock className="h-6 w-6" aria-hidden="true" />
                    }
                  />
                </TableCell>
              </TableRow>
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
