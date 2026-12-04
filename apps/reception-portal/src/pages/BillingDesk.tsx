import {
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Select,
  StatCard,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import {
  BarChart3,
  FileText,
  Plus,
  Printer,
  Receipt,
  ReceiptText,
  Wallet,
} from "lucide-react";

export default function BillingDesk() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing desk"
        subtitle="Collect payments, track invoices and print receipts."
        actions={
          <Button variant="primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record payment
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Select aria-label="Payment date" defaultValue="today">
          <option value="today">Today</option>
          <option value="week">Last 7 days</option>
          <option value="month">Last 30 days</option>
        </Select>
        <Select aria-label="Payment status" defaultValue="all">
          <option value="all">All payment statuses</option>
          <option value="paid">Paid</option>
          <option value="partially-paid">Partially paid</option>
          <option value="unpaid">Unpaid</option>
        </Select>
        <Input
          placeholder="Search invoice or patient"
          aria-label="Search invoice or patient"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Collected today"
          value="—"
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Unpaid invoices"
          value="—"
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Receipts issued"
          value="—"
          icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          header={
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-navy">
                  Payment activity
                </h2>
                <p className="mt-0.5 text-sm text-muted">
                  Collections over the last 7 days
                </p>
              </div>
              <Button variant="secondary" size="sm">
                Last 7 days
              </Button>
            </div>
          }
        >
          <EmptyState
            title="No activity yet"
            description="Payment activity will appear here once invoices are processed."
            icon={<BarChart3 className="h-6 w-6" aria-hidden="true" />}
          />
        </Card>

        <Card
          header={
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-navy">
                Receipt preview
              </h2>
              <Button variant="secondary" size="sm">
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print receipt
              </Button>
            </div>
          }
        >
          <EmptyState
            title="No receipt selected"
            description="Select an invoice to preview and print its receipt."
            icon={<ReceiptText className="h-6 w-6" aria-hidden="true" />}
          />
        </Card>
      </div>

      <Card
        className="p-0"
        header={
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-navy">Recent invoices</h2>
            <Button variant="secondary" size="sm">
              All invoices
            </Button>
          </div>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice / Patient</TableHead>
              <TableHead>Issued</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <tbody>
            <TableRow>
              <TableCell colSpan={6}>
                <EmptyState
                  title="No invoices yet"
                  description="New invoices will appear here once they are created."
                  icon={<ReceiptText className="h-6 w-6" aria-hidden="true" />}
                />
              </TableCell>
            </TableRow>
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
