import { Card, EmptyState, PageHeader } from "@medi-care/ui";
import { Users } from "lucide-react";

export default function LiveTokenQueue() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Check-in queue"
        subtitle="Manage arrivals and move patients through the front desk queue."
      />

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Now serving</h2>
            <p className="mt-0.5 text-sm text-muted">
              The patient currently at the front desk.
            </p>
          </div>
        }
      >
        <EmptyState
          title="No patients in queue"
          description="Patients checked in at the front desk will appear here."
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
        />
      </Card>
    </div>
  );
}
