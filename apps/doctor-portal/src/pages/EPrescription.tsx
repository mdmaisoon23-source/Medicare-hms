import { Alert, Card, EmptyState, PageHeader } from "@medi-care/ui";
import { Pill } from "lucide-react";

export default function EPrescription() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="E-prescriptions"
        subtitle="Create and manage electronic prescriptions for your patients."
      />

      <Alert
        variant="info"
        title="Prescriptions start in a consultation"
        description="Open a patient's consultation in the EMR workspace to create and issue an e-prescription."
      />

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Prescriptions</h2>
            <p className="mt-0.5 text-sm text-muted">
              Electronic prescriptions issued to your patients will appear here.
            </p>
          </div>
        }
      >
        <EmptyState
          title="No prescriptions yet"
          description="Once a prescription is created from a consultation, it will be listed here."
          icon={<Pill className="h-6 w-6" aria-hidden="true" />}
        />
      </Card>
    </div>
  );
}
