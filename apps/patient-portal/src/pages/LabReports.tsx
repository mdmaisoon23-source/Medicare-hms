import { useEffect, useState } from "react";
import {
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
  CheckCircle2,
  Clock3,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import { api } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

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

export default function LabReports() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [hasPatient, setHasPatient] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = async () => {
    setLoading(true);
    setError("");
    try {
      const patientsRes = await api.get<any>("/patients/");
      const patients = Array.isArray(patientsRes)
        ? patientsRes
        : patientsRes?.patients ?? [];
      const patient = patients.find(
        (row: any) => Boolean(user?.id) && row.user_id === user?.id,
      );

      const ordersRes = await api.get<any>("/lab/orders/");
      const orderList = Array.isArray(ordersRes)
        ? ordersRes
        : ordersRes?.orders ?? [];

      setOrders(
        patient?.id
          ? orderList.filter((order: any) => order.patient_id === patient.id)
          : [],
      );
      setHasPatient(Boolean(patient));

      try {
        const testsRes = await api.get<any>("/lab/tests/");
        setTests(Array.isArray(testsRes) ? testsRes : testsRes?.tests ?? []);
      } catch {
        setTests([]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load lab reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [user?.id]);

  const testName = (testId: string) => {
    const match = tests.find((test: any) => test.id === testId);
    return match?.name || testId || "—";
  };

  const completed = orders.filter(
    (order: any) => order.status === "completed",
  ).length;
  const pending = orders.filter(
    (order: any) => order.status !== "completed",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab reports"
        subtitle="Review your laboratory results."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={loadReports}
            isLoading={loading}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        }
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
              title="Total reports"
              value={orders.length}
              icon={<FlaskConical className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Completed"
              value={completed}
              icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Pending"
              value={pending}
              icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Lab reports</h2>
            <p className="mt-0.5 text-sm text-muted">
              Laboratory tests and results linked to your patient record.
            </p>
          </div>
        }
        footer={
          !loading && !error && orders.length > 0 ? (
            <p className="text-sm text-muted">
              Showing {orders.length} reports
            </p>
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load lab reports"
            message={error}
            onRetry={loadReports}
            onDismiss={() => setError("")}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No lab reports yet"
            description={
              hasPatient
                ? "Laboratory results for your record will appear here once they are available."
                : "Lab reports link to your patient record. Ask the hospital front desk to link your account before results can be shown."
            }
            icon={<FlaskConical className="h-6 w-6" aria-hidden="true" />}
            action={
              <Button type="button" variant="secondary" onClick={loadReports}>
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
                  <TableHead>Test</TableHead>
                  <TableHead>Ordered by</TableHead>
                  <TableHead>Ordered on</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {orders.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-navy">
                      {testName(order.test_id)}
                    </TableCell>
                    <TableCell>{order.ordered_by || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(order.order_date)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status || "ordered"} />
                    </TableCell>
                    <TableCell>{order.result_value || "—"}</TableCell>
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
