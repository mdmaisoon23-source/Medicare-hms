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
  Activity,
  ClipboardList,
  FileText,
  Search,
  SlidersHorizontal,
  Stethoscope,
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
        label="DOCTOR PORTAL"
        title="Clinical workspace"
        subtitle="Review today's consultations, waiting patients, and clinical follow-ups."
        actionLabel="Open schedule"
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
            title="Consultations"
            value={stats.consultations || 0}
            icon={<Stethoscope className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Patients waiting"
            value={stats.waiting || 0}
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Results to review"
            value={stats.results || 0}
            icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Open notes"
            value={stats.notes || 0}
            icon={<FileText className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Consultation activity
              </h2>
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
              description="Consultation activity will appear here once visits are recorded."
              icon={<Activity className="h-6 w-6" aria-hidden="true" />}
            />
          )}
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Visit status</h2>
              <p className="mt-0.5 text-sm text-muted">Current visit snapshot</p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : (
            <EmptyState
              title="No visit data yet"
              description="Visit status will appear here when consultations are recorded."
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
                Today's consultations
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Visits recorded for today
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
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Visit</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="p-0">
                    <EmptyState
                      title="No consultations yet"
                      description="Consultations recorded today will appear in this list."
                      icon={
                        <Stethoscope className="h-6 w-6" aria-hidden="true" />
                      }
                    />
                  </TableCell>
                </TableRow>
              </tbody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
