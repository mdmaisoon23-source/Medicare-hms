import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Skeleton,
} from "@medi-care/ui";
import {
  IdCard,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { api } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatRole(value?: string) {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-navy">{value}</dd>
    </div>
  );
}

function CardHeader({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
        {icon}
      </span>
      <h2 className="text-lg font-semibold text-navy">{children}</h2>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    setError("");

    if (!user) {
      setPatient(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get<any>("/patients/");
      const list = Array.isArray(res) ? res : res?.patients ?? [];
      const linked = list.find(
        (row: any) => Boolean(user.id) && row.user_id === user.id,
      );
      setPatient(linked ?? null);
    } catch (err: any) {
      setError(err.message || "Failed to load your profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [user?.id]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My profile"
        subtitle="Your account and patient record details."
        actions={
          user ? (
            <Button
              type="button"
              variant="secondary"
              onClick={loadProfile}
              isLoading={loading}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Refresh
            </Button>
          ) : undefined
        }
      />

      {!user ? (
        <Card>
          <EmptyState
            title="No account available"
            description="Sign in to view your account and patient record details."
            icon={<User className="h-6 w-6" aria-hidden="true" />}
          />
        </Card>
      ) : loading ? (
        <div className="space-y-6">
          <Skeleton variant="card" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Skeleton variant="card" />
            <Skeleton variant="card" />
          </div>
        </div>
      ) : error ? (
        <ErrorAlert
          title="Unable to load your profile"
          message={error}
          onRetry={loadProfile}
          onDismiss={() => setError("")}
        />
      ) : (
        <>
          <Card>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar name={user.full_name} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-2xl font-bold text-navy">
                    {user.full_name || "Patient"}
                  </h2>
                  <Badge variant="accent">{formatRole(user.role)}</Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {user.email || "—"}
                </p>
                {user.hospital_name && (
                  <p className="mt-1 text-sm text-muted">
                    {user.hospital_name}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {patient ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card
                header={
                  <CardHeader
                    icon={<IdCard className="h-4 w-4" aria-hidden="true" />}
                  >
                    Personal details
                  </CardHeader>
                }
              >
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoRow label="UHID" value={patient.uhid || "—"} />
                  <InfoRow
                    label="Date of birth"
                    value={formatDate(patient.date_of_birth)}
                  />
                  <InfoRow label="Gender" value={patient.gender || "—"} />
                  <InfoRow
                    label="Blood group"
                    value={patient.blood_group || "—"}
                  />
                  <InfoRow label="Phone" value={patient.phone || "—"} />
                  <InfoRow label="Address" value={patient.address || "—"} />
                </dl>
              </Card>

              <div className="space-y-6">
                <Card
                  header={
                    <CardHeader
                      icon={
                        <ShieldCheck
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      }
                    >
                      Medical information
                    </CardHeader>
                  }
                >
                  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InfoRow
                      label="Allergies"
                      value={patient.allergies || "None recorded"}
                    />
                    <InfoRow
                      label="Chronic conditions"
                      value={patient.chronic_conditions || "None recorded"}
                    />
                  </dl>
                </Card>

                <Card
                  header={
                    <CardHeader
                      icon={<Phone className="h-4 w-4" aria-hidden="true" />}
                    >
                      Emergency contact
                    </CardHeader>
                  }
                >
                  <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InfoRow
                      label="Contact name"
                      value={patient.emergency_contact_name || "—"}
                    />
                    <InfoRow
                      label="Contact phone"
                      value={
                        <span className="inline-flex items-center gap-1.5">
                          <Phone
                            className="h-3.5 w-3.5 text-muted"
                            aria-hidden="true"
                          />
                          {patient.emergency_contact_phone || "—"}
                        </span>
                      }
                    />
                  </dl>
                </Card>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <Card
                header={
                  <CardHeader
                    icon={<IdCard className="h-4 w-4" aria-hidden="true" />}
                  >
                    Account
                  </CardHeader>
                }
              >
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoRow label="Email" value={user.email || "—"} />
                  <InfoRow label="Role" value={formatRole(user.role)} />
                  <InfoRow
                    label="Hospital"
                    value={user.hospital_name || "—"}
                  />
                  <InfoRow label="User ID" value={user.id || "—"} />
                </dl>
              </Card>

              <Card>
                <EmptyState
                  title="No patient record linked"
                  description="A hospital patient record must be linked to your account before your medical details can be shown. Contact the hospital front desk to link your record."
                  icon={<IdCard className="h-6 w-6" aria-hidden="true" />}
                  action={
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={loadProfile}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Refresh
                    </Button>
                  }
                />
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
