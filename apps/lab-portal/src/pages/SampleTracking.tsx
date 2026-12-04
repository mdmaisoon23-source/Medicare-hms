import { useEffect, useState } from "react";
import {
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Pagination,
  Skeleton,
  StatCard,
  StatusBadge,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import { CheckCircle2, Clock3, TestTube } from "lucide-react";
import { api } from "@/services/api";

const PAGE_SIZE = 10;

function formatStatus(value?: string) {
  if (!value) return "Unknown";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function stageLabel(status?: string) {
  switch (status) {
    case "ordered":
      return "Awaiting collection";
    case "sample_collected":
      return "Collected";
    case "completed":
      return "Processing complete";
    default:
      return formatStatus(status);
  }
}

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

export default function SampleTracking() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<any>("/lab/orders/");
      const list = Array.isArray(res) ? res : res?.orders ?? [];
      setOrders(list);
    } catch (err: any) {
      setError(err.message || "Failed to load samples");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const awaitingCollection = orders.filter(
    (order) => order.status === "ordered",
  ).length;
  const inProcessing = orders.filter(
    (order) => order.status === "sample_collected",
  ).length;
  const completed = orders.filter(
    (order) => order.status === "completed",
  ).length;

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedOrders = orders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sample tracking"
        subtitle="Track sample collection and processing stages."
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
              title="Awaiting collection"
              value={awaitingCollection}
              icon={<Clock3 className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="In processing"
              value={inProcessing}
              icon={<TestTube className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Completed"
              value={completed}
              icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Sample pipeline</h2>
            <p className="mt-0.5 text-sm text-muted">
              Collection and processing stages derived from order status.
            </p>
          </div>
        }
        footer={
          !loading && !error && orders.length > 0 ? (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={orders.length}
              pageSize={PAGE_SIZE}
            />
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load sample tracking"
            message={error}
            onRetry={loadOrders}
            onDismiss={() => setError("")}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No samples to track yet"
            description="Samples will appear here once laboratory orders are created."
            icon={<TestTube className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Test</TableHead>
                  <TableHead>Ordered on</TableHead>
                  <TableHead>Sample stage</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {pagedOrders.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell className="whitespace-nowrap font-medium text-navy">
                      {order.id || "—"}
                    </TableCell>
                    <TableCell>{order.patient_id || "—"}</TableCell>
                    <TableCell>{order.test_id || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(order.order_date)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-slate">
                          {stageLabel(order.status)}
                        </span>
                        <StatusBadge status={order.status || "unknown"} />
                      </div>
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
