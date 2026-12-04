import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  DateInput,
  EmptyState,
  Input,
  PageHeader,
  Skeleton,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from "@medi-care/ui";
import { ClipboardList, Save } from "lucide-react";
import { api } from "@/services/api";

export default function EMR() {
  const [form, setForm] = useState({
    patient_id: "", vitals: "", symptoms: "", diagnosis: "", notes: "", follow_up_date: ""
  });
  const [consultations, setConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [consultationsLoading, setConsultationsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadConsultations = async () => {
    try {
      const res = await api.get<any>("/consultations/");
      setConsultations(res.consultations || []);
    } catch (err: any) {
      setError(err.message || "Failed to load consultations");
    } finally {
      setConsultationsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.post<any>("/consultations/", {
        patient_id: form.patient_id,
        vitals: form.vitals,
        symptoms: form.symptoms,
        diagnosis: form.diagnosis,
        notes: form.notes,
        follow_up_date: form.follow_up_date || undefined,
      });
      setMessage("Consultation saved successfully!");
      setForm({ patient_id: "", vitals: "", symptoms: "", diagnosis: "", notes: "", follow_up_date: "" });
      loadConsultations();
    } catch (err: any) {
      setError(err.message || "Failed to save consultation");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Consultation / EMR"
        subtitle="Record patient vitals, symptoms, diagnosis, and notes."
      />

      {error && (
        <Alert
          variant="error"
          title="Something went wrong"
          description={error}
          onDismiss={() => setError("")}
        />
      )}
      {message && (
        <Alert
          variant="success"
          title="Consultation saved"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">New consultation</h2>
            <p className="mt-0.5 text-sm text-muted">
              Capture the clinical details for this visit.
            </p>
          </div>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
            <Input
              label="Patient ID"
              value={form.patient_id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              required
            />
            <DateInput
              label="Follow-up date"
              value={form.follow_up_date}
              onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
            />
          </div>

          <Input
            label="Vitals (BP, pulse, temperature, etc.)"
            value={form.vitals}
            onChange={(e) => setForm({ ...form, vitals: e.target.value })}
          />

          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
            <Input
              label="Symptoms"
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            />
            <Input
              label="Diagnosis"
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            />
          </div>

          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={loading}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save consultation
          </Button>
        </form>
      </Card>

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Recent consultations
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              The latest consultations saved in this workspace.
            </p>
          </div>
        }
      >
        {consultationsLoading ? (
          <Skeleton variant="row" count={3} />
        ) : consultations.length === 0 ? (
          <EmptyState
            title="No consultations yet"
            description="Saved consultations will appear here once the first visit is recorded."
            icon={<ClipboardList className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Follow-up</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {consultations.map((consultation: any) => (
                  <TableRow key={consultation.id}>
                    <TableCell className="whitespace-nowrap font-medium text-navy">
                      {consultation.consultation_date || "—"}
                    </TableCell>
                    <TableCell>{consultation.patient_id || "—"}</TableCell>
                    <TableCell>{consultation.diagnosis || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {consultation.follow_up_date || "—"}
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
