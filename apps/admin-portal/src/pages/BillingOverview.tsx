import { useState, useEffect } from "react";
import {
  AlertCircle,
  Clock,
  Download,
  Plus,
  Receipt,
  Wallet,
} from "lucide-react";
import {
  PageHeader,
  StatCard,
  Card,
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  StatusBadge,
  EmptyState,
  ErrorAlert,
  Skeleton,
  Pagination,
  Button,
  Select,
} from "@medi-care/ui";
import { api } from "@/services/api";

const formatCurrency = (value: number) => {
  const amount = Number(value) || 0;
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
};

const formatDate = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function BillingOverview() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBills();
  }, []);

  const loadBills = async () => {
    try {
      const res = await api.get<any[]>("/billing/bills/");
      setBills(Array.isArray(res) ? res : (res as any)?.bills ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((sum, b) => sum + (b.amount_paid || 0), 0);
  const totalDue = bills.reduce((sum, b) => sum + (b.amount_due || 0), 0);
  const totalBilled = bills.reduce(
    (sum, b) => sum + (b.grand_total || 0),
    0,
  );
  const overdueBills = bills.filter((b) => b.status === "overdue");
  const overdueTotal = overdueBills.reduce(
    (sum, b) => sum + (b.amount_due || 0),
    0,
  );
  const totalPages = Math.max(1, Math.ceil(bills.length / 10));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing overview"
        subtitle="Monitor collections, outstanding balances and invoices."
        actions={
          <>
            <Button type="button" variant="secondary">
              <Download className="h-4 w-4" aria-hidden="true" />
              Export summary
            </Button>
            <Button type="button" variant="primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create invoice
            </Button>
          </>
        }
      />

      <div className="-mb-4 flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-52">
          <Select defaultValue="01-03 Dec 2026">
            <option>01-03 Dec 2026</option>
            <option>27 Nov - 03 Dec 2026</option>
            <option>This month</option>
          </Select>
        </div>
        <div className="w-full sm:w-48">
          <Select defaultValue="All departments">
            <option>All departments</option>
            <option>Cardiology</option>
            <option>Orthopedics</option>
            <option>General Medicine</option>
            <option>Emergency</option>
          </Select>
        </div>
        <div className="w-full sm:w-52">
          <Select defaultValue="All payment statuses">
            <option>All payment statuses</option>
            <option>Paid</option>
            <option>Partially paid</option>
            <option>Unpaid</option>
            <option>Overdue</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total billed"
          value={formatCurrency(totalBilled)}
          icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Collected"
          value={formatCurrency(totalRevenue)}
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Outstanding"
          value={formatCurrency(totalDue)}
          icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Overdue"
          value={formatCurrency(overdueTotal)}
          icon={<Clock className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <Card
        className="p-0"
        header={
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-navy">Recent invoices</h2>
            <p className="text-sm text-muted">
              {bills.length} invoice{bills.length === 1 ? "" : "s"} on record
            </p>
          </div>
        }
        footer={
          !loading && !error && bills.length > 0 ? (
            <Pagination
              page={1}
              totalPages={totalPages}
              onPageChange={() => {}}
              totalItems={bills.length}
              pageSize={10}
            />
          ) : undefined
        }
      >
        {loading ? (
          <div className="p-6">
            <Skeleton variant="row" count={6} />
          </div>
        ) : error ? (
          <div className="p-6">
            <ErrorAlert message={error} onRetry={loadBills} />
          </div>
        ) : bills.length === 0 ? (
          <EmptyState
            title="No invoices yet"
            description="New invoices will appear here as soon as they are created."
            icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice / patient</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {bills.slice(0, 10).map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <p className="font-semibold text-navy">{b.bill_number}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {b.patient_id || "-"}
                    </p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDate(b.created_at)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium text-navy">
                    {formatCurrency(b.grand_total)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatCurrency(b.amount_paid)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        b.status === "partial" ? "partially paid" : b.status
                      }
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button type="button" variant="quiet" size="sm">
                      View invoice
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
