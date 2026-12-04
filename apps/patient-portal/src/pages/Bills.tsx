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
  CreditCard,
  Receipt,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { api } from "@/services/api";

function money(value: unknown) {
  const amount = Number(value);
  return `₹${Number.isFinite(amount) ? amount.toLocaleString("en-IN") : 0}`;
}

export default function Bills() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBills = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<any>("/billing/bills/");
      const list = Array.isArray(res) ? res : res?.bills ?? [];
      setBills(list);
    } catch (err: any) {
      setError(err.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  const totalBilled = bills.reduce(
    (sum, bill: any) => sum + (Number(bill.grand_total) || 0),
    0,
  );
  const totalPaid = bills.reduce(
    (sum, bill: any) => sum + (Number(bill.amount_paid) || 0),
    0,
  );
  const totalDue = bills.reduce(
    (sum, bill: any) => sum + (Number(bill.amount_due) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bills & payments"
        subtitle="View bills and manage your payments."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={loadBills}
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
              title="Total billed"
              value={money(totalBilled)}
              icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Paid"
              value={money(totalPaid)}
              icon={<CreditCard className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Outstanding"
              value={money(totalDue)}
              icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">My bills</h2>
            <p className="mt-0.5 text-sm text-muted">
              Bills issued against your patient record.
            </p>
          </div>
        }
        footer={
          !loading && !error && bills.length > 0 ? (
            <p className="text-sm text-muted">Showing {bills.length} bills</p>
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load bills"
            message={error}
            onRetry={loadBills}
            onDismiss={() => setError("")}
          />
        ) : bills.length === 0 ? (
          <EmptyState
            title="No bills yet"
            description="Bills issued to your patient record will appear here."
            icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
            action={
              <Button type="button" variant="secondary" onClick={loadBills}>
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
                  <TableHead>Bill number</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {bills.map((bill: any) => (
                  <TableRow key={bill.id}>
                    <TableCell className="font-semibold text-navy">
                      {bill.bill_number || "—"}
                    </TableCell>
                    <TableCell>{bill.bill_type || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {money(bill.grand_total)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {money(bill.amount_paid)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {money(bill.amount_due)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={bill.status || "unpaid"} />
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
