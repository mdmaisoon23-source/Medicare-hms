import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Skeleton,
  StatusBadge,
} from "@medi-care/ui";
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

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>
      <div className="mt-1 text-sm font-medium text-navy">{value}</div>
    </div>
  );
}

const tabs = ["Overview", "Visits & admissions", "Documents", "Billing", "Activity"];

export default function PatientProfile() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPatient();
  }, [id]);

  const loadPatient = async () => {
    try {
      const res = await api.get<any>(`/patients/${id}`);
      setPatient(res);
    } catch (err: any) {
      setError(err.message || "Failed to load patient");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Patient profile"
          subtitle="Patient demographics, care history and administrative details."
        />
        <Skeleton variant="card" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton variant="card" count={2} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Patient profile"
          subtitle="Patient demographics, care history and administrative details."
        />
        <ErrorAlert
          title="Unable to load patient"
          message={error}
          onRetry={loadPatient}
        />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Patient profile"
          subtitle="Patient demographics, care history and administrative details."
        />
        <Card>
          <EmptyState
            title="Patient not found"
            description="The patient you're looking for doesn't exist or may have been removed."
            action={
              <Button variant="secondary" onClick={() => navigate("/patients")}>
                Back to patients
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const fullName =
    `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.trim() || "-";
  const age = formatAge(patient.date_of_birth);
  const metaItems: string[] = [];
  if (patient.uhid) metaItems.push(`MRN ${patient.uhid}`);
  if (patient.gender) metaItems.push(patient.gender);
  if (age !== "-") metaItems.push(`${age} years`);
  if (patient.date_of_birth) metaItems.push(`DOB ${patient.date_of_birth}`);

  const location =
    [
      patient.department?.name || patient.department,
      patient.ward,
      patient.bed,
    ]
      .filter(Boolean)
      .join(" · ") || "-";

  const emergencyContact =
    [patient.emergency_contact_name, patient.emergency_contact_phone]
      .filter(Boolean)
      .join(" · ") || "-";

  const attendingPhysician =
    patient.attending_physician?.full_name ||
    patient.attending_physician ||
    "-";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient profile"
        subtitle="Patient demographics, care history and administrative details."
      />

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar name={fullName} size="lg" />
            <div className="min-w-0">
              <h2 className="truncate text-2xl font-bold text-navy">
                {fullName}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {metaItems.length > 0 ? metaItems.join(" · ") : "MRN -"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => navigate("/patients")}>
              Back to patients
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-page p-1">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            className={[
              "rounded-[10px] px-4 py-2 text-sm transition-colors",
              index === 0
                ? "bg-white font-semibold text-accent-dark shadow-sm"
                : "font-medium text-muted hover:text-navy",
            ].join(" ")}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          header={
            <h2 className="text-lg font-semibold text-navy">
              Personal information
            </h2>
          }
        >
          <div className="space-y-4">
            <InfoRow label="Phone" value={patient.phone || "-"} />
            <InfoRow label="Email" value={patient.email || "-"} />
            <InfoRow label="Address" value={patient.address || "-"} />
            <InfoRow label="Emergency contact" value={emergencyContact} />
            <InfoRow label="Blood group" value={patient.blood_group || "-"} />
            <InfoRow label="Allergies" value={patient.allergies || "-"} />
            <InfoRow
              label="Chronic conditions"
              value={patient.chronic_conditions || "-"}
            />
          </div>
        </Card>

        <Card
          header={
            <h2 className="text-lg font-semibold text-navy">
              Current admission
            </h2>
          }
        >
          <div className="space-y-4">
            <InfoRow label="Department / ward" value={location} />
            <InfoRow
              label="Attending physician"
              value={attendingPhysician}
            />
            <InfoRow label="Admitted" value={patient.admitted_at || "-"} />
            <InfoRow
              label="Status"
              value={
                patient.status ? (
                  <StatusBadge status={patient.status} />
                ) : (
                  "-"
                )
              }
            />
            <InfoRow label="Allergies" value={patient.allergies || "-"} />
          </div>
        </Card>
      </div>

      <Card
        header={
          <h2 className="text-lg font-semibold text-navy">Recent activity</h2>
        }
      >
        <EmptyState
          title="No recent activity"
          description="Patient activity will appear here as care events are recorded."
        />
      </Card>
    </div>
  );
}
