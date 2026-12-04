import { useEffect, useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  PageHeader,
  Skeleton,
  StatCard,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import {
  CalendarDays,
  FileHeart,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import { api } from "@/services/api";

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

function toTime(value?: string) {
  if (!value) return 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export default function MedicalRecords() {
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecords = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<any>("/consultations/");
      const list = Array.isArray(res) ? res : res?.consultations ?? [];
      setConsultations(list);
    } catch (err: any) {
      setError(err.message || "Failed to load records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const sortedConsultations = [...consultations].sort(
    (a, b) =>
      toTime(b.consultation_date) - toTime(a.consultation_date),
  );
  const latestDate = sortedConsultations.find((consultation: any) =>
    Boolean(consultation.consultation_date),
  )?.consultation_date;
  const followUps = consultations.filter(
    (consultation: any) => Boolean(consultation.follow_up_date),
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health records"
        subtitle="Your medical history and consultations."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={loadRecords}
            isLoading={loading}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} variant="card" />
          ))}
        </div>
      ) : (
        !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Consultations"
              value={consultations.length}
              icon={<FileHeart className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Last visit"
              value={latestDate ? formatDate(latestDate) : "—"}
              icon={<Stethoscope className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Follow-ups"
              value={followUps}
              icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Consultation history
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Your recorded consultations, symptoms, and diagnoses.
            </p>
          </div>
        }
        footer={
          !loading && !error && consultations.length > 0 ? (
            <p className="text-sm text-muted">
              Showing {consultations.length} consultations
            </p>
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={4} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load health records"
            message={error}
            onRetry={loadRecords}
            onDismiss={() => setError("")}
          />
        ) : consultations.length === 0 ? (
          <EmptyState
            title="No consultations recorded"
            description="Your consultation history will appear here once a visit is completed."
            icon={<FileHeart className="h-6 w-6" aria-hidden="true" />}
            action={
              <Button type="button" variant="secondary" onClick={loadRecords}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh
              </Button>
            }
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Symptoms</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Follow-up</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {consultations.map((consultation: any) => (
                  <TableRow key={consultation.id}>
                    <TableCell className="font-medium text-navy">
                      {consultation.doctor_id || "—"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(consultation.consultation_date)}
                    </TableCell>
                    <TableCell>{consultation.symptoms || "—"}</TableCell>
                    <TableCell>{consultation.diagnosis || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(consultation.follow_up_date)}
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
