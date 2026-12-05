import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  Input,
  PageHeader,
  Pagination,
  Select,
  Skeleton,
  StatusBadge,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import { Plus } from "lucide-react";
import { api } from "@/services/api";

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function isWithinRegistrationRange(value: string | undefined, range: string) {
  if (range === "all") return true;
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();
  if (range === "today") {
    return (
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate()
    );
  }

  const days = range === "week" ? 7 : range === "month" ? 30 : 0;
  if (!days) return true;
  const start = new Date(now);
  start.setDate(start.getDate() - days);
  return date >= start;
}

const PAGE_SIZE = 10;

export default function PatientList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [page, setPage] = useState(1);

  const loadPatients = () => {
    setLoading(true);
    setError("");
    api.get<any>("/patients/").then(res => {
      setPatients(res.patients || []);
      setLoading(false);
    }).catch(() => {
      setError("We could not load the patient records. Please try again.");
      setLoading(false);
    });
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const filteredPatients = patients.filter((p: any) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      `${p.first_name || ""} ${p.last_name || ""}`
        .toLowerCase()
        .includes(query) ||
      p.uhid?.toLowerCase().includes(query) ||
      p.phone?.toLowerCase().includes(query);

    const isActive = p.is_active !== false && p.status?.toLowerCase() !== "inactive";
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" ? isActive : !isActive);

    const matchesDate = isWithinRegistrationRange(p.created_at, dateFilter);

    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagePatients = filteredPatients.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const updateStatus = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const updateDate = (value: string) => {
    setDateFilter(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient directory"
        subtitle="Find patient records and manage registration details."
        actions={
          <Button variant="primary" onClick={() => navigate("/patients")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Register patient
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          placeholder="Search name, UHID or phone"
          aria-label="Search patients"
          value={search}
          onChange={(e) => updateSearch(e.target.value)}
        />
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => updateStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        <Select
          aria-label="Filter by registration date"
          value={dateFilter}
          onChange={(e) => updateDate(e.target.value)}
        >
          <option value="all">Registration date</option>
          <option value="today">Today</option>
          <option value="week">Last 7 days</option>
          <option value="month">Last 30 days</option>
        </Select>
      </div>

      <Card
        header={
          <h2 className="text-lg font-semibold text-navy">Registered patients</h2>
        }
        footer={
          !loading && !error && filteredPatients.length > 0 ? (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filteredPatients.length}
              pageSize={PAGE_SIZE}
            />
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : error ? (
          <ErrorAlert
            title="Could not load patients"
            message={error}
            onRetry={loadPatients}
          />
        ) : filteredPatients.length === 0 ? (
          <EmptyState
            title="No patients found"
            description="Try adjusting your search or filters."
            action={
              patients.length === 0 ? (
                <Button variant="primary" onClick={() => navigate("/patients")}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Register patient
                </Button>
              ) : undefined
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Date of birth</TableHead>
                <TableHead>Phone number</TableHead>
                <TableHead>Blood group</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {pagePatients.map((p: any) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="font-semibold text-navy">
                      {p.first_name} {p.last_name}
                    </div>
                    <div className="mt-0.5 text-xs text-muted">
                      {p.uhid || "—"}
                    </div>
                  </TableCell>
                  <TableCell>{formatDate(p.date_of_birth)}</TableCell>
                  <TableCell>{p.phone || "—"}</TableCell>
                  <TableCell>{p.blood_group || "—"}</TableCell>
                  <TableCell>
                    <StatusBadge
                      status={
                        p.status ||
                        (p.is_active === false ? "Inactive" : "Active")
                      }
                    />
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
