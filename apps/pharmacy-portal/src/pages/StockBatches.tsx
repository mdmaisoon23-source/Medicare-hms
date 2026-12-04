import { Card, EmptyState, PageHeader } from "@medi-care/ui";
import { Boxes } from "lucide-react";

export default function StockBatches() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock batches"
        subtitle="View medicine batches and expiry tracking."
      />

      <Card>
        <EmptyState
          title="No stock batches available"
          description="Batches created through goods receipt will appear here."
          icon={<Boxes className="h-6 w-6" aria-hidden="true" />}
        />
      </Card>
    </div>
  );
}
