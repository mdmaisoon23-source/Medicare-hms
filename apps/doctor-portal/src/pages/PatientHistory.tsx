import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Avatar,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Skeleton,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import { ClipboardList, UserRound } from "lucide-react";
import { api } from "@/services/api";

function formatAge(dateOfBirth?: string) {
  if (!dateOfBirth) return "—";
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return "—";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birth.getDate())
  ) {
    age -= 1;
  }
  return age >= 0 ? `${age}` : "—";
}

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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-navy">{value}</p>
    </div>
  );
}

export default function PatientHistory() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [patientRes, consultationsRes] = await Promise.all([
        api.get<any>(`/patients/${id}`),
        api.get<any>(`/consultations/?patient_id=${id}`),
      ]);
      setPatient(patientRes);
      setConsultations(consultationsRes.consultations || []);
    } catch (err: any) {
      setError(err.message || "Failed to load patient history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [id]);

  const fullName = patient
    ? `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.trim() || "—"
    : "—";
  const age = formatAge(patient?.date_of_birth);
  const metaItems: string[] = [];
  if (patient?.uhid) metaItems.push(`MRN ${patient.uhid}`);
  if (patient?.gender) metaItems.push(patient.gender);
  if (age !== "—") metaItems.push(`${age} years`);
  if (patient?.date_of_birth)
    metaItems.push(`DOB ${formatDate(patient.date_of_birth)}`);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient history"
        subtitle="Review the patient's consultation history and clinical notes."
      />

      {loading ? (
        <>
          <Skeleton variant="card" />
          <Skeleton variant="card" count={2} />
        </>
      ) : error ? (
        <ErrorAlert
          title="Unable to load patient history"
          message={error}
          onRetry={loadHistory}
          onDismiss={() => setError("")}
        />
      ) : !patient ? (
        <Card>
          <EmptyState
            title="Patient not found"
            description="The patient you're looking for doesn't exist or may have been removed."
            icon={<UserRound className="h-6 w-6" aria-hidden="true" />}
          />
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex min-w-0 items-center gap-4">
              <Avatar name={fullName} size="lg" />
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-bold text-navy">
                  {fullName}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {metaItems.length > 0
                    ? metaItems.join(" · ")
                    : "MRN —"}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              <InfoRow label="UHID / MRN" value={patient.uhid || "—"} />
              <InfoRow label="Gender" value={patient.gender || "—"} />
              <InfoRow
                label="Age"
                value={age !== "—" ? `${age} years` : "—"}
              />
              <InfoRow
                label="Date of birth"
                value={
                  patient.date_of_birth
                    ? formatDate(patient.date_of_birth)
                    : "—"
                }
              />
              <InfoRow label="Phone" value={patient.phone || "—"} />
              <InfoRow
                label="Blood group"
                value={patient.blood_group || "—"}
              />
              <InfoRow label="Allergies" value={patient.allergies || "—"} />
              <InfoRow
                label="Chronic conditions"
                value={patient.chronic_conditions || "—"}
              />
            </div>
          </Card>

          <Card
            className="overflow-hidden"
            header={
              <div>
                <h2 className="text-lg font-semibold text-navy">
                  Consultation history
                </h2>
                <p className="mt-0.5 text-sm text-muted">
                  Recorded visits for this patient.
                </p>
              </div>
            }
          >
            {consultations.length === 0 ? (
              <EmptyState
                title="No consultation history"
                description="Consultations recorded for this patient will appear here."
                icon={<ClipboardList className="h-6 w-6" aria-hidden="true" />}
              />
            ) : (
              <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Diagnosis</TableHead>
                      <TableHead>Symptoms</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead>Follow-up</TableHead>
                    </TableRow>
                  </TableHeader>
                  <tbody>
                    {consultations.map((consultation: any) => (
                      <TableRow key={consultation.id}>
                        <TableCell className="whitespace-nowrap font-medium text-navy">
                          {formatDate(consultation.consultation_date)}
                        </TableCell>
                        <TableCell>
                          {consultation.doctor_id || "—"}
                        </TableCell>
                        <TableCell>
                          {consultation.diagnosis || "—"}
                        </TableCell>
                        <TableCell>
                          {consultation.symptoms || "—"}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          {consultation.notes || "—"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {consultation.follow_up_date
                            ? formatDate(consultation.follow_up_date)
                            : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
