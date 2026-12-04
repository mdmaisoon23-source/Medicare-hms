import { Alert, Card, EmptyState, PageHeader } from "@medi-care/ui";
import { PackageCheck } from "lucide-react";

export default function GoodsReceipt() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Goods receipt"
        subtitle="Receive stock against purchase orders."
      />

      <Alert
        variant="info"
        title="Receipts are recorded against purchase orders"
        description="Goods receipts capture the stock received for a purchase order and update batch quantities."
      />

      <Card>
        <EmptyState
          title="No goods receipts yet"
          description="Received stock will appear here once a goods receipt is recorded against a purchase order."
          icon={<PackageCheck className="h-6 w-6" aria-hidden="true" />}
        />
      </Card>
    </div>
  );
}
