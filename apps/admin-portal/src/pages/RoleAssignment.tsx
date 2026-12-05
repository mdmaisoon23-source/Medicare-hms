import { useState, useEffect } from "react";
import {
  Alert,
  Button,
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
  Badge,
} from "@medi-care/ui";
import { ShieldCheck } from "lucide-react";
import { api } from "@/services/api";

export default function RoleAssignment() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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

  const updateRole = (userId: string, newRole: string) => {
    setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
  };

  const saveRoles = async () => {
    if (users.length === 0) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await Promise.all(
        users.map((u) => api.patch(`/users/${u.id}`, { role: u.role })),
      );
      setMessage("Role assignments saved successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to update roles");
    } finally {
      setSaving(false);
    }
  };

  const roles = ["admin", "receptionist", "doctor", "nurse", "pharmacist", "lab_technician", "patient"];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role assignment"
        subtitle="Control which hospital records and actions staff can access."
        actions={
          <Button
            variant="primary"
            onClick={saveRoles}
            isLoading={saving}
          >
            Save role assignment
          </Button>
        }
      />

      {error && (
        <ErrorAlert
          message={error}
          title="Unable to load role assignments"
          onRetry={loadUsers}
        />
      )}

      {message && (
        <Alert variant="success" description={message} />
      )}

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Assign access</h2>
            <p className="mt-1 text-sm text-muted">
              Choose a staff member, then review the permissions for their portal
              role.
            </p>
          </div>
        }
        footer={
          <Pagination
            page={1}
            totalPages={1}
            totalItems={users.length}
            pageSize={10}
            onPageChange={() => {}}
          />
        }
      >
        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : users.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Staff members will appear here once their accounts are created."
            icon={<ShieldCheck className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Current role</TableHead>
                <TableHead>Assign role</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-semibold text-navy">
                    {u.full_name}
                  </TableCell>
                  <TableCell className="text-muted">{u.email}</TableCell>
                  <TableCell>
                    <Badge variant="accent">
                      {u.role.replace(/_/g, " ").replace(/^\w/, (c: string) => c.toUpperCase())}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="-mb-4 min-w-[160px]">
                      <Select
                        value={u.role}
                        onChange={(e) => updateRole(u.id, e.target.value)}
                        className="h-9 text-sm"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                          </option>
                        ))}
                      </Select>
                    </div>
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
