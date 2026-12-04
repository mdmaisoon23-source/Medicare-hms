import { Card, EmptyState, PageHeader } from "@medi-care/ui";
import { ShoppingCart } from "lucide-react";

export default function PurchaseOrders() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase orders"
        subtitle="Create and manage supplier purchase orders."
      />

      <Card>
        <EmptyState
          title="No purchase orders yet"
          description="Purchase orders raised with suppliers will appear here."
          icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
        />
      </Card>
    </div>
  );
}
