import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Button,
  Card,
  Donut,
  EmptyState,
  ErrorAlert,
  HeroBanner,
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
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FlaskConical,
  PieChart,
  Search,
  SlidersHorizontal,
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

function formatStatus(value?: string) {
  if (!value) return "Unknown";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function Dashboard() {
  const [orders, setOrders] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [testsTotal, setTestsTotal] = useState(0);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [ordersRes, testsRes] = await Promise.all([
        api.get<any>("/lab/orders/"),
        api.get<any>("/lab/tests/"),
      ]);

      const orderList = Array.isArray(ordersRes)
        ? ordersRes
        : ordersRes?.orders ?? [];
      const testList = Array.isArray(testsRes)
        ? testsRes
        : testsRes?.tests ?? [];

      setOrders(orderList);
      setTests(testList);
      setOrdersTotal(
        typeof ordersRes?.total === "number"
          ? ordersRes.total
          : orderList.length,
      );
      setTestsTotal(
        typeof testsRes?.total === "number" ? testsRes.total : testList.length,
      );
    } catch (err: any) {
      setError(err.message || "Failed to load laboratory data");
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

  const pending = orders.filter((order) => order.status !== "completed").length;
  const completed = orders.filter(
    (order) => order.status === "completed",
  ).length;

  const sortedOrders = [...orders].sort((a: any, b: any) => {
    const aTime = a.order_date ? new Date(a.order_date).getTime() : 0;
    const bTime = b.order_date ? new Date(b.order_date).getTime() : 0;
    return (
      (Number.isNaN(bTime) ? 0 : bTime) - (Number.isNaN(aTime) ? 0 : aTime)
    );
  });
  const recentOrders = sortedOrders.slice(0, 6);

  const hasDatedOrders = orders.some((order) => {
    if (!order.order_date) return false;
    const date = new Date(order.order_date);
    return !Number.isNaN(date.getTime());
  });

  const last7Days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });

  const dailyData = last7Days.map((date) => {
    const next = new Date(date);
    next.setDate(next.getDate() + 1);
    const count = orders.filter((order) => {
      if (!order.order_date) return false;
      const orderDate = new Date(order.order_date);
      if (Number.isNaN(orderDate.getTime())) return false;
      return orderDate >= date && orderDate < next;
    }).length;
    return {
      label: date.toLocaleDateString("en-GB", { weekday: "short" }),
      value: count,
    };
  });

  const statusCounts = orders.reduce<Record<string, number>>((acc, order) => {
    const key = order.status || "unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const donutData = Object.entries(statusCounts).map(([label, value]) => ({
    label: formatStatus(label),
    value,
  }));

  return (
    <div className="space-y-6">
      <HeroBanner
        label="LAB PORTAL"
        title="Laboratory workspace"
        subtitle="Track lab orders, sample collection, and verified results from a single workspace."
        actionLabel="New order"
      />

      {error && (
        <ErrorAlert
          title="Unable to load laboratory data"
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
              title="Lab tests"
              value={testsTotal}
              icon={<FlaskConical className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Lab orders"
              value={ordersTotal}
              icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Pending orders"
              value={pending}
              icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Completed orders"
              value={completed}
              icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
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
                Order activity
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Activity over the last 7 days
              </p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : !hasDatedOrders ? (
            <EmptyState
              title="No activity yet"
              description="Lab orders recorded over the last 7 days will appear here."
              icon={<Activity className="h-6 w-6" aria-hidden="true" />}
            />
          ) : (
            <BarChart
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
              <h2 className="text-lg font-semibold text-navy">Order status</h2>
              <p className="mt-0.5 text-sm text-muted">
                Current order snapshot
              </p>
            </div>
          }
        >
          {loading ? (
            <Skeleton variant="chart" />
          ) : donutData.length === 0 ? (
            <EmptyState
              title="No order data yet"
              description="Order statuses will appear here once orders are recorded."
              icon={<PieChart className="h-6 w-6" aria-hidden="true" />}
            />
          ) : (
            <Donut data={donutData} />
          )}
        </Card>
      </div>

      <Card
        className="overflow-hidden"
        header={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Recent lab orders
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                The latest laboratory orders in this workspace.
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
          !loading && !error && recentOrders.length > 0 ? (
            <p className="text-sm text-muted">
              Showing {recentOrders.length} of {ordersTotal} orders
            </p>
          ) : undefined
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
        ) : recentOrders.length === 0 ? (
          <EmptyState
            title="No lab orders yet"
            description="Laboratory orders will appear here once they are created."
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
                {recentOrders.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-navy">
                      {order.patient_id || "—"}
                    </TableCell>
                    <TableCell>{testName(order.test_id)}</TableCell>
                    <TableCell>{order.ordered_by || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(order.order_date)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status || "ordered"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        to="/orders"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-dark hover:underline"
                      >
                        Manage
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
