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
import { FileCheck2, ShieldCheck, Users } from "lucide-react";
import { api } from "@/services/api";

const PAGE_SIZE = 10;

function formatDateTime(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Reports() {
  const [orders, setOrders] = useState<any[]>([]);
  const [reportsTotal, setReportsTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  const loadReports = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<any>("/lab/orders/?status=completed");
      const list = Array.isArray(res) ? res : res?.orders ?? [];
      setOrders(list);
      setReportsTotal(typeof res?.total === "number" ? res.total : list.length);
    } catch (err: any) {
      setError(err.message || "Failed to load lab reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const verifiedResults = orders.filter((order) => order.verified_at).length;
  const uniquePatients = new Set(
    orders.map((order) => order.patient_id).filter(Boolean),
  ).size;

  const totalPages = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedOrders = orders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab reports"
        subtitle="Review completed laboratory results."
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
              title="Completed reports"
              value={reportsTotal}
              icon={<FileCheck2 className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Verified results"
              value={verifiedResults}
              icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Patients"
              value={uniquePatients}
              icon={<Users className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Completed reports</h2>
            <p className="mt-0.5 text-sm text-muted">
              Laboratory orders with verified results.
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
            title="Unable to load lab reports"
            message={error}
            onRetry={loadReports}
            onDismiss={() => setError("")}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No completed reports yet"
            description="Completed laboratory results will appear here once results are verified."
            icon={<FileCheck2 className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Test</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Verified by</TableHead>
                  <TableHead>Verified at</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {pagedOrders.map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium text-navy">
                      {order.patient_id || "—"}
                    </TableCell>
                    <TableCell>{order.test_id || "—"}</TableCell>
                    <TableCell>{order.result_value || "—"}</TableCell>
                    <TableCell>{order.verified_by || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDateTime(order.verified_at)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status || "completed"} />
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
