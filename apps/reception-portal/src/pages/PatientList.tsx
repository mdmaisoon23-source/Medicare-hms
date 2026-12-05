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

export default function PatientList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const totalPages = Math.max(1, Math.ceil(patients.length / 10));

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
        />
        <Select aria-label="Filter by status" defaultValue="all">
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </Select>
        <Select aria-label="Filter by registration date" defaultValue="all">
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
          !loading && !error && patients.length > 0 ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                Showing {patients.length} of {patients.length} patients
              </p>
              <Pagination
                page={1}
                totalPages={totalPages}
                onPageChange={() => {}}
              />
            </div>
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
        ) : patients.length === 0 ? (
          <EmptyState
            title="No patients yet"
            description="No patients found. Register a new patient to get started."
            action={
              <Button variant="primary" onClick={() => navigate("/patients")}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Register patient
              </Button>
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
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {patients.map((p: any) => (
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
                  <TableCell>
                    <span className="font-semibold text-accent-dark hover:underline">
                      View record
                    </span>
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
