import { useState, useEffect } from "react";
import { Download, FileText, ShieldCheck } from "lucide-react";
import {
  PageHeader,
  Card,
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  EmptyState,
  ErrorAlert,
  Skeleton,
  Pagination,
  Button,
  Input,
  Select,
  Alert,
} from "@medi-care/ui";
import { api } from "@/services/api";

const formatDateTime = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDetails = (log: any) => {
  const value = log.new_values || log.old_values || log.ip_address;
  if (!value) return "-";
  return typeof value === "string" ? value : JSON.stringify(value);
};

export default function AuditLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const res = await api.get<any[]>("/audit/logs/");
      setLogs(res || []);
    } catch (err: any) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(logs.length / 20));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit log"
        subtitle="Track who viewed or changed each record, and when."
        actions={
          <Button type="button" variant="secondary">
            <Download className="h-4 w-4" aria-hidden="true" />
            Export audit log
          </Button>
        }
      />

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Filter activity</h2>
            <p className="mt-1 text-sm text-muted">
              Times are shown in the hospital timezone: America/Los_Angeles.
            </p>
          </div>
        }
      >
        <div className="-mb-4 flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-48">
            <Select defaultValue="01-03 Dec 2026">
              <option>01-03 Dec 2026</option>
              <option>27 Nov - 03 Dec 2026</option>
              <option>This month</option>
            </Select>
          </div>
          <div className="w-full sm:w-40">
            <Select defaultValue="All staff">
              <option>All staff</option>
              <option>Administrators</option>
              <option>Clinicians</option>
              <option>Front desk</option>
            </Select>
          </div>
          <div className="w-full sm:w-40">
            <Select defaultValue="All actions">
              <option>All actions</option>
              <option>Viewed</option>
              <option>Created</option>
              <option>Changed</option>
              <option>Exported</option>
              <option>Deleted</option>
            </Select>
          </div>
          <div className="w-full sm:w-44">
            <Select defaultValue="All record types">
              <option>All record types</option>
              <option>Patient</option>
              <option>Appointment</option>
              <option>Staff</option>
              <option>Lab result</option>
              <option>Report</option>
            </Select>
          </div>
          <div className="w-full sm:w-52">
            <Input placeholder="Search record ID" />
          </div>
        </div>

        <div className="mt-6">
          <Alert
            variant="success"
            title="Read-only audit trail"
            description="Events are retained for compliance. Audit entries cannot be edited or deleted from this portal."
          />
        </div>
      </Card>

      <Card
        className="p-0"
        header={
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-navy">
              Record access &amp; changes
            </h2>
            <p className="text-sm text-muted">
              {logs.length} audit event{logs.length === 1 ? "" : "s"}
            </p>
          </div>
        }
        footer={
          !loading && !error && logs.length > 0 ? (
            <Pagination
              page={1}
              totalPages={totalPages}
              onPageChange={() => {}}
              totalItems={logs.length}
              pageSize={20}
            />
          ) : undefined
        }
      >
        {loading ? (
          <div className="p-6">
            <Skeleton variant="row" count={8} />
          </div>
        ) : error ? (
          <div className="p-6">
            <ErrorAlert message={error} onRetry={loadLogs} />
          </div>
        ) : logs.length === 0 ? (
          <EmptyState
            title="No audit records found"
            description="Record access and changes will appear here as they happen."
            icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Who</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Record</TableHead>
                <TableHead>When</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {logs.slice(0, 20).map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium text-navy">
                    {l.user_id || "-"}
                  </TableCell>
                  <TableCell className="capitalize">
                    {l.action || "-"}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-navy capitalize">
                      {l.entity_type || "-"}
                    </span>
                    <span className="text-muted"> · {l.entity_id || "-"}</span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {formatDateTime(l.created_at)}
                  </TableCell>
                  <TableCell
                    className="max-w-[260px] truncate"
                    title={formatDetails(l)}
                  >
                    {formatDetails(l)}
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
