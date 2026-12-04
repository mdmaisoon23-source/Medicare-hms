import { useEffect, useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  ErrorAlert,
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
  AlertTriangle,
  CalendarClock,
  CircleAlert,
  Pill,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { api } from "@/services/api";

export default function Dashboard() {
  const [medicinesTotal, setMedicinesTotal] = useState(0);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [expiry, setExpiry] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [medicinesRes, lowStockRes, expiryRes] = await Promise.all([
        api.get<any>("/pharmacy/medicines/"),
        api.get<any>("/pharmacy/alerts/low-stock"),
        api.get<any>("/pharmacy/alerts/expiry"),
      ]);

      const medicines = Array.isArray(medicinesRes)
        ? medicinesRes
        : medicinesRes?.medicines ?? [];

      setMedicinesTotal(
        typeof medicinesRes?.total === "number"
          ? medicinesRes.total
          : medicines.length,
      );
      setLowStock(
        Array.isArray(lowStockRes) ? lowStockRes : lowStockRes?.alerts ?? [],
      );
      setExpiry(
        Array.isArray(expiryRes) ? expiryRes : expiryRes?.alerts ?? [],
      );
    } catch (err: any) {
      setError(err.message || "Failed to load pharmacy data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeAlerts = lowStock.length + expiry.length;

  return (
    <div className="space-y-6">
      <HeroBanner
        label="PHARMACY PORTAL"
        title="Pharmacy operations"
        subtitle="Keep medicine inventory, dispensing, and stock alerts in one place."
        actionLabel="New dispense"
      />

      {error && (
        <ErrorAlert
          title="Unable to load pharmacy data"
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
              title="Medicines"
              value={medicinesTotal}
              icon={<Pill className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Low-stock items"
              value={lowStock.length}
              icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Expiring soon"
              value={expiry.length}
              icon={<CalendarClock className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Active alerts"
              value={activeAlerts}
              icon={<CircleAlert className="h-5 w-5" aria-hidden="true" />}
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
                Dispensing activity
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
              description="Dispensing activity will appear here once medicines are dispensed."
              icon={<Activity className="h-6 w-6" aria-hidden="true" />}
            />
          )}
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">Fulfilment</h2>
              <p className="mt-0.5 text-sm text-muted">
                Dispensing snapshot
              </p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : (
            <EmptyState
              title="No fulfilment data yet"
              description="Fulfilment progress will appear here when dispensing is recorded."
              icon={<Pill className="h-6 w-6" aria-hidden="true" />}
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
                Prescription queue
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Prescriptions waiting to be dispensed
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
                  <TableHead>Prescription</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="p-0">
                    <EmptyState
                      title="No prescriptions in the queue"
                      description="Prescriptions waiting to be dispensed will appear in this list."
                      icon={<Pill className="h-6 w-6" aria-hidden="true" />}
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
