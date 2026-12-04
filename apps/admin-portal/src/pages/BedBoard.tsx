import { useState, useEffect } from "react";
import {
  Card,
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  Badge,
  StatusBadge,
  Skeleton,
  ErrorAlert,
  EmptyState,
  PageHeader,
} from "@medi-care/ui";
import { BedDouble } from "lucide-react";

export default function BedBoard() {
  const [board, setBoard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadBedBoard = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/v1/admissions/bed-board");
      if (res.ok) {
        const data = await res.json();
        setBoard(data.board || []);
      }
    } catch (err: any) {
      setMessage(err.message || "Failed to load bed board");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadBedBoard(); }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bed board"
        subtitle="View bed occupancy across all wards."
      />

      {message && (
        <ErrorAlert
          message={message}
          title="Unable to load bed board"
          onRetry={loadBedBoard}
        />
      )}

      {loading ? (
        <Skeleton variant="card" count={2} />
      ) : board.length === 0 ? (
        <Card>
          <EmptyState
            title="No wards available"
            description="Bed occupancy will appear here once wards are configured."
            icon={<BedDouble className="h-6 w-6" aria-hidden="true" />}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {board.map((ward: any) => (
            <Card
              key={ward.ward_id}
              header={
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-semibold text-navy">
                    {ward.ward_name}
                  </h2>
                  <Badge variant="info">{ward.beds.length} beds</Badge>
                </div>
              }
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bed number</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Daily rate</TableHead>
                  </TableRow>
                </TableHeader>
                <tbody>
                  {ward.beds.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="py-0">
                        <EmptyState
                          title="No beds in this ward"
                          description="Beds added to this ward will appear here."
                          icon={<BedDouble className="h-6 w-6" aria-hidden="true" />}
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    ward.beds.map((bed: any) => (
                      <TableRow key={bed.id}>
                        <TableCell className="font-semibold text-navy">
                          {bed.bed_number}
                        </TableCell>
                        <TableCell className="text-slate">
                          {bed.bed_type}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={bed.status} />
                        </TableCell>
                        <TableCell className="text-slate">
                          ₹{bed.daily_rate}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </tbody>
              </Table>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
