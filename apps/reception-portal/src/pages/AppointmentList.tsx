import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  EmptyState,
  PageHeader,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import { CalendarPlus, Plus } from "lucide-react";

export default function AppointmentList() {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        subtitle="Manage doctor schedules, bookings and walk-in visits."
      />

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">
              Today's appointments
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Appointments booked for today.
            </p>
          </div>
        }
      >
        <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Visit type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <tbody>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="p-0">
                  <EmptyState
                    title="No appointments yet"
                    description="Book an appointment to see it listed here."
                    icon={<CalendarPlus className="h-6 w-6" aria-hidden="true" />}
                    action={
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => navigate("/appointments")}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        New appointment
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            </tbody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
