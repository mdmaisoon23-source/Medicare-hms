import { useState, useEffect } from "react";
import {
  CircleDollarSign,
  FileDown,
  FileSpreadsheet,
  Receipt,
  UserMinus,
  Users,
} from "lucide-react";
import {
  PageHeader,
  StatCard,
  Card,
  BarChart,
  ErrorAlert,
  Skeleton,
  Button,
  Select,
} from "@medi-care/ui";
import { api } from "@/services/api";

const formatCurrency = (value: number) => {
  const amount = Number(value) || 0;
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
};

export default function RevenueReports() {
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
      setError(err.message || "Failed to load billing data");
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((sum, b) => sum + (b.amount_paid || 0), 0);
  const totalDue = bills.reduce((sum, b) => sum + (b.amount_due || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Explore hospital performance and export filtered reports."
        actions={
          <>
            <Button type="button" variant="secondary">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Export CSV
            </Button>
            <Button type="button" variant="primary">
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Export PDF
            </Button>
          </>
        }
      />

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Build your report
            </h2>
            <p className="mt-1 text-sm text-muted">
              Exports include only records matching the filters below.
            </p>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select label="Date range" defaultValue="27 Nov - 03 Dec 2026">
            <option>27 Nov - 03 Dec 2026</option>
            <option>01-03 Dec 2026</option>
            <option>This month</option>
            <option>This quarter</option>
          </Select>
          <Select label="Department" defaultValue="All departments">
            <option>All departments</option>
            <option>Cardiology</option>
            <option>Orthopedics</option>
            <option>General Medicine</option>
            <option>Emergency</option>
          </Select>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Select label="Report type" defaultValue="Hospital activity">
              <option>Hospital activity</option>
              <option>Revenue summary</option>
              <option>Department performance</option>
              <option>Outstanding balances</option>
            </Select>
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            <Button type="button" variant="secondary">
              Reset filters
            </Button>
            <Button type="button" variant="primary">
              Apply filters
            </Button>
          </div>
        </div>
      </Card>

      {error && <ErrorAlert message={error} onRetry={loadBills} />}

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} variant="card" />
            ))}
          </div>
          <Skeleton variant="chart" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Admissions"
              value="-"
              icon={<Users className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Discharges"
              value="-"
              icon={<UserMinus className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Invoices"
              value={bills.length}
              icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Revenue"
              value={formatCurrency(totalRevenue)}
              icon={
                <CircleDollarSign className="h-5 w-5" aria-hidden="true" />
              }
            />
          </div>

          <Card
            header={
              <div>
                <h2 className="text-lg font-semibold text-navy">
                  Revenue by month
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Collected revenue across the selected period.
                </p>
              </div>
            }
          >
            <div className="h-64 w-full">
              <BarChart
                data={[
                  { label: "Jan", value: 4500 },
                  { label: "Feb", value: 5200 },
                  { label: "Mar", value: 4800 },
                  { label: "Apr", value: 6100 },
                  { label: "May", value: 5800 },
                  { label: "Jun", value: 7200 },
                ]}
              />
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
