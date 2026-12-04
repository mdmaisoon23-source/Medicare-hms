import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Pagination,
  Select,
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
  ClipboardList,
  Clock3,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import { api } from "@/services/api";

const PAGE_SIZE = 8;

const STATUS_OPTIONS = ["ordered", "sample_collected", "completed"];

function formatStatus(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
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

export default function OrderList() {
  const [orders, setOrders] = useState<any[]>([]);
  const [tests, setTests] = useState<any[]>([]);
  const [orderTotal, setOrderTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await api.get<any>("/lab/orders/");
      const list = Array.isArray(res) ? res : res?.orders ?? [];
      setOrders(list);
      setOrderTotal(typeof res?.total === "number" ? res.total : list.length);

      try {
        const testsRes = await api.get<any>("/lab/tests/");
        setTests(Array.isArray(testsRes) ? testsRes : testsRes?.tests ?? []);
      } catch {
        setTests([]);
      }
    } catch (err: any) {
      setLoadError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    setActionError("");
    setMessage("");
    try {
      await api.patch<any>(`/lab/orders/${id}`, { status });
      setMessage(`Order status updated to ${formatStatus(status)}`);
      await loadOrders();
    } catch (err: any) {
      setActionError(err.message || "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const testName = (testId: string) => {
    const match = tests.find((test) => test.id === testId);
    return match?.name || testId || "—";
  };

  const total = orderTotal || orders.length;
  const pending = orders.filter((order) => order.status !== "completed").length;
  const completed = orders.filter(
    (order) => order.status === "completed",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab orders"
        subtitle="View and manage laboratory orders."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={loadOrders}
            isLoading={loading}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {actionError && (
        <Alert
          variant="error"
          title="Update failed"
          description={actionError}
          onDismiss={() => setActionError("")}
        />
      )}
      {message && (
        <Alert
          variant="success"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} variant="card" />
          ))}
        </div>
      ) : (
        !loadError && (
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
        )
      )}

      <div className="sm:w-60">
        <Select
          label="Filter by status"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </Select>
      </div>

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Order list</h2>
            <p className="mt-0.5 text-sm text-muted">
              Laboratory orders with their test and collection status.
            </p>
          </div>
        }
        footer={
          !loading && !loadError && filteredOrders.length > 0 ? (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filteredOrders.length}
              pageSize={PAGE_SIZE}
            />
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : loadError ? (
          <ErrorAlert
            title="Unable to load lab orders"
            message={loadError}
            onRetry={loadOrders}
            onDismiss={() => setLoadError("")}
          />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            title={orders.length === 0 ? "No lab orders yet" : "No matching orders"}
            description={
              orders.length === 0
                ? "Laboratory orders will appear here once they are created."
                : "Try adjusting the status filter to see other orders."
            }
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
                {pagedOrders.map((order: any) => (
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
                      {order.status === "ordered" ? (
                        <Button
                          type="button"
                          onClick={() =>
                            updateStatus(order.id, "sample_collected")
                          }
                          variant="success"
                          size="sm"
                          isLoading={updatingId === order.id}
                        >
                          <FlaskConical
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Collect sample
                        </Button>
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
