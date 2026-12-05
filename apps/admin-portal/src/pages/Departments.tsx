import { useState, useEffect, useRef } from "react";
import {
  Button,
  Input,
  Select,
  Card,
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  Pagination,
  Skeleton,
  ErrorAlert,
  EmptyState,
  PageHeader,
} from "@medi-care/ui";
import { Plus, Building2 } from "lucide-react";
import { api } from "@/services/api";

export default function Departments() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newDept, setNewDept] = useState("");
  const addDepartmentInputRef = useRef<HTMLInputElement>(null);

  const focusAddDepartment = () => {
    addDepartmentInputRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    addDepartmentInputRef.current?.focus();
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      const res = await api.get<any[]>("/departments/");
      setDepartments(res || []);
    } catch (err: any) {
      setError(err.message || "Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  const addDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDept.trim()) return;
    try {
      await api.post<any>("/departments/", { name: newDept });
      setNewDept("");
      setDepartments([...departments, { name: newDept }]);
    } catch (err: any) {
      setError(err.message || "Failed to add department");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        subtitle="Organise clinical teams and department leadership."
        actions={
          <Button variant="primary" onClick={focusAddDepartment}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add department
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded-[10px] border border-border bg-white px-4 py-2 text-sm font-semibold text-navy shadow-soft"
        >
          Departments
        </button>
        <button
          type="button"
          className="rounded-[10px] px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-navy"
        >
          Staff directory
        </button>
        <button
          type="button"
          className="rounded-[10px] px-4 py-2 text-sm font-medium text-muted transition-colors hover:text-navy"
        >
          Roles &amp; permissions
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-64">
          <Input placeholder="Search department" />
        </div>
        <div className="w-full sm:w-48">
          <Select defaultValue="">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
      </div>

      {error && (
        <ErrorAlert
          message={error}
          title="Unable to load departments"
          onRetry={loadDepartments}
        />
      )}

      <Card
        header={
          <h2 className="text-lg font-semibold text-navy">Hospital departments</h2>
        }
        footer={
          <Pagination
            page={1}
            totalPages={1}
            totalItems={departments.length}
            pageSize={6}
            onPageChange={() => {}}
          />
        }
      >
        <form
          onSubmit={addDepartment}
          className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="w-full sm:max-w-sm">
            <Input
              ref={addDepartmentInputRef}
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              placeholder="New department name"
              required
            />
          </div>
          <Button type="submit" variant="primary" className="sm:mb-4">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add department
          </Button>
        </form>

        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : departments.length === 0 ? (
          <EmptyState
            title="No departments yet"
            description="Add a department to organise clinical teams and leadership."
            icon={<Building2 className="h-6 w-6" aria-hidden="true" />}
            action={
              <Button variant="outline" onClick={focusAddDepartment}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add department
              </Button>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Department head</TableHead>
                <TableHead>Staff</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {departments.map((d) => (
                <TableRow key={d.id || d.name}>
                  <TableCell className="font-semibold text-navy">
                    {d.name}
                  </TableCell>
                  <TableCell className="text-muted">-</TableCell>
                  <TableCell className="text-muted">-</TableCell>
                  <TableCell className="text-muted">-</TableCell>
                  <TableCell className="text-muted">-</TableCell>
                  <TableCell>
                    <button
                      type="button"
                      className="text-sm font-semibold text-accent-dark transition-colors hover:underline"
                    >
                      Manage
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Card
        header={
          <h2 className="text-lg font-semibold text-navy">
            Keep department access up to date
          </h2>
        }
      >
        <p className="text-sm text-muted">
          Staff access follows their assigned role. Review permissions whenever
          a staff member moves departments.
        </p>
      </Card>
    </div>
  );
}
