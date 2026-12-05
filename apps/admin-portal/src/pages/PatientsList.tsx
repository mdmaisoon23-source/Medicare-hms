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
  StatCard,
  StatusBadge,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import {
  Bed,
  CheckCircle2,
  Stethoscope,
  UserPlus,
  Users,
} from "lucide-react";
import { api } from "@/services/api";

function formatAge(dateOfBirth?: string) {
  if (!dateOfBirth) return "-";
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return "-";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birth.getDate())
  ) {
    age -= 1;
  }
  return age >= 0 ? `${age}` : "-";
}

function formatStatus(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function PatientsList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const res = await api.get<any[]>("/patients/");
      setPatients(Array.isArray(res) ? res : (res as any)?.patients ?? []);
    } catch (err: any) {
      setError(err.message || "Failed to load patients");
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      p.first_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.last_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.uhid?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statuses = ["registered", "checked_in", "in_consultation", "completed", "cancelled"];

  const totalPatients = patients.length;
  const admittedCount = patients.filter(
    (patient) => patient.status === "admitted",
  ).length;
  const outpatientCount = patients.filter(
    (patient) => patient.status === "outpatient",
  ).length;
  const dischargedCount = patients.filter(
    (patient) => patient.status === "discharged",
  ).length;
  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / 10));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients list"
        subtitle="Find and manage patient records across your hospital."
        actions={
          <Button variant="primary" onClick={() => navigate("/patients/new")}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Register patient
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          placeholder="Search patients by name or UHID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:w-80"
        />
        <div className="sm:w-48">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total patients"
          value={totalPatients}
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Admitted"
          value={admittedCount}
          icon={<Bed className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Outpatients"
          value={outpatientCount}
          icon={<Stethoscope className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Discharged"
          value={dischargedCount}
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <Card
        className="overflow-hidden p-0"
        header={
          <h2 className="text-lg font-semibold text-navy">Patient records</h2>
        }
        footer={
          <Pagination
            page={1}
            totalPages={totalPages}
            onPageChange={() => {}}
            totalItems={filteredPatients.length}
            pageSize={10}
          />
        }
      >
        {error ? (
          <div className="p-5 sm:p-6">
            <ErrorAlert
              title="Unable to load patients"
              message={error}
              onRetry={loadPatients}
            />
          </div>
        ) : loading ? (
          <div className="p-5 sm:p-6">
            <Skeleton variant="row" count={6} />
          </div>
        ) : filteredPatients.length === 0 ? (
          <EmptyState
            title="No patients found"
            description="Try adjusting your search or status filter."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient / MRN</TableHead>
                <TableHead>Age / sex</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Last visit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {filteredPatients.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-semibold text-navy">
                      {p.first_name} {p.last_name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {p.uhid || "-"}
                    </p>
                  </TableCell>
                  <TableCell>
                    {formatAge(p.date_of_birth)} / {p.gender || "-"}
                  </TableCell>
                  <TableCell>
                    {p.department?.name || p.department || "-"}
                  </TableCell>
                  <TableCell>
                    {p.last_visit || p.updated_at || "-"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={p.status || "unknown"} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="quiet"
                      size="sm"
                      onClick={() => navigate(`/patients/${p.id}`)}
                    >
                      View profile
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
