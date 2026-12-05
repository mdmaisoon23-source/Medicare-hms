import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Badge,
  Button,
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
import { Building2, Plus, UserCheck, Users } from "lucide-react";
import { api } from "@/services/api";

export default function StaffManagement() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await api.get<any[]>("/users/");
      setUsers(res || []);
    } catch (err: any) {
      setError(err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const totalStaff = users.length;
  const activeStaff = users.filter(
    (user) => user.is_active !== false,
  ).length;
  const totalPages = Math.max(1, Math.ceil(users.length / 10));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff directory"
        subtitle="Manage hospital staff, departments and access."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate("/departments")}
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Departments
            </Button>
            <Button variant="primary" onClick={() => navigate("/staff/add")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add staff
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total staff"
          value={totalStaff}
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          title="Active accounts"
          value={activeStaff}
          icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <Card
        className="overflow-hidden p-0"
        header={
          <h2 className="text-lg font-semibold text-navy">Hospital staff</h2>
        }
        footer={
          <Pagination
            page={1}
            totalPages={totalPages}
            onPageChange={() => {}}
            totalItems={users.length}
            pageSize={10}
          />
        }
      >
        {error ? (
          <div className="p-5 sm:p-6">
            <ErrorAlert
              title="Unable to load staff"
              message={error}
              onRetry={loadUsers}
            />
          </div>
        ) : loading ? (
          <div className="p-5 sm:p-6">
            <Skeleton variant="row" count={6} />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            title="No staff found"
            description="Staff accounts will appear here once they are created."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff member</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <p className="font-semibold text-navy">
                      {u.full_name || "-"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {u.email || u.id || "-"}
                    </p>
                  </TableCell>
                  <TableCell>{u.organization?.name || "-"}</TableCell>
                  <TableCell>
                    <Badge variant="info" size="sm">
                      {u.role || "-"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge
                      status={u.is_active === false ? "inactive" : "active"}
                    />
                  </TableCell>
                  <TableCell>
                    {u.last_active || u.last_login || "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="quiet"
                      size="sm"
                      onClick={() => navigate(`/staff/edit/${u.id}`)}
                    >
                      Edit staff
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
