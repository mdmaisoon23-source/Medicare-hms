import { useEffect, useState } from "react";
import {
  Badge,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Skeleton,
  StatCard,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@medi-care/ui";
import {
  AlertTriangle,
  CalendarClock,
  CircleAlert,
  PackageX,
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

export default function Alerts() {
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [expiry, setExpiry] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("low");

  const loadAlerts = async () => {
    setLoading(true);
    setError("");
    try {
      const [lowStockRes, expiryRes] = await Promise.all([
        api.get<any>("/pharmacy/alerts/low-stock"),
        api.get<any>("/pharmacy/alerts/expiry"),
      ]);
      setLowStock(
        Array.isArray(lowStockRes) ? lowStockRes : lowStockRes?.alerts ?? [],
      );
      setExpiry(
        Array.isArray(expiryRes) ? expiryRes : expiryRes?.alerts ?? [],
      );
    } catch (err: any) {
      setError(err.message || "Failed to load stock alerts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const total = lowStock.length + expiry.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock alerts"
        subtitle="Monitor low-stock and expiring medicine batches."
      />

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
              title="Low stock"
              value={lowStock.length}
              icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Expiring soon"
              value={expiry.length}
              icon={<CalendarClock className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Total alerts"
              value={total}
              icon={<CircleAlert className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      {loading ? (
        <Card>
          <Skeleton variant="row" count={3} />
        </Card>
      ) : error ? (
        <ErrorAlert
          title="Unable to load stock alerts"
          message={error}
          onRetry={loadAlerts}
          onDismiss={() => setError("")}
        />
      ) : total === 0 ? (
        <Card>
          <EmptyState
            title="No stock alerts"
            description="Low-stock and expiring batch alerts will appear here."
            icon={<PackageX className="h-6 w-6" aria-hidden="true" />}
          />
        </Card>
      ) : (
        <Card>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="low">
                Low stock ({lowStock.length})
              </TabsTrigger>
              <TabsTrigger value="expiry">
                Expiring soon ({expiry.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="low">
              {lowStock.length === 0 ? (
                <EmptyState
                  title="No low-stock alerts"
                  description="Batches that fall below their reorder level will appear here."
                  icon={<AlertTriangle className="h-6 w-6" aria-hidden="true" />}
                />
              ) : (
                <div className="space-y-3">
                  {lowStock.map((alert: any) => (
                    <div
                      key={alert.batch_id}
                      className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 text-warning">
                          <AlertTriangle
                            className="h-5 w-5"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy">
                            Batch {alert.batch_number || "—"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            Medicine ID: {alert.medicine_id || "—"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-right">
                          <p className="text-xs text-muted">Remaining</p>
                          <p className="text-sm font-semibold text-navy">
                            {alert.remaining_quantity ?? "—"}
                          </p>
                        </div>
                        <Badge variant="warning">Low stock</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="expiry">
              {expiry.length === 0 ? (
                <EmptyState
                  title="No expiry alerts"
                  description="Batches approaching their expiry date will appear here."
                  icon={<CalendarClock className="h-6 w-6" aria-hidden="true" />}
                />
              ) : (
                <div className="space-y-3">
                  {expiry.map((alert: any) => (
                    <div
                      key={alert.batch_id}
                      className="flex flex-col gap-3 rounded-2xl border border-danger/30 bg-danger-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 text-danger">
                          <CalendarClock
                            className="h-5 w-5"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy">
                            Batch {alert.batch_number || "—"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted">
                            Medicine ID: {alert.medicine_id || "—"} · Expires{" "}
                            {formatDate(alert.expiry_date)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-right">
                          <p className="text-xs text-muted">Remaining</p>
                          <p className="text-sm font-semibold text-navy">
                            {alert.remaining_quantity ?? "—"}
                          </p>
                        </div>
                        <Badge variant="error">Expiring soon</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      )}
    </div>
  );
}
