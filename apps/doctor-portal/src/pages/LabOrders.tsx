import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import { api } from "@/services/api";

export default function LabOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const ordersRes = await api.get<any>("/lab/orders/");
      setOrders(ordersRes.orders || []);

      try {
        const testsRes = await api.get<any>("/lab/tests/");
        setTests(testsRes.tests || []);
      } catch {
        setTests([]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load lab orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const testName = (testId: string) => {
    const match = tests.find((test) => test.id === testId);
    return match?.name || testId || "—";
  };

  const total = orders.length;
  const completed = orders.filter((order) => order.status === "completed").length;
  const pending = orders.filter((order) => order.status !== "completed").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab orders"
        subtitle="Order and track laboratory tests for your patients."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={loadData}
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total orders"
            value={total}
            icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Pending"
            value={pending}
            icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            title="Completed"
            value={completed}
            icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
          />
        </div>
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Lab orders</h2>
            <p className="mt-0.5 text-sm text-muted">
              Laboratory tests ordered for your patients.
            </p>
          </div>
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load lab orders"
            message={error}
            onRetry={loadData}
            onDismiss={() => setError("")}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No lab orders yet"
            description="Lab tests ordered for your patients will appear here."
            icon={<FlaskConical className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Test</TableHead>
                  <TableHead>Ordered by</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {orders.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-navy">
                      {order.patient_id || "—"}
                    </TableCell>
                    <TableCell>{testName(order.test_id)}</TableCell>
                    <TableCell>{order.ordered_by || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {order.order_date || "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status || "ordered"} />
                    </TableCell>
                    <TableCell className="text-right">
                      {order.patient_id ? (
                        <Link
                          to={`/patients/${order.patient_id}/history`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-dark hover:underline"
                        >
                          View history
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : (
                        "—"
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
