import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  Input,
  PageHeader,
  Skeleton,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import { Pill, Plus } from "lucide-react";
import { api } from "@/services/api";

export default function MedicineMaster() {
  const [form, setForm] = useState({
    name: "", generic_name: "", category: "", strength: "", form: "", hsn_code: ""
  });
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [catalogError, setCatalogError] = useState("");

  const loadMedicines = async () => {
    setCatalogLoading(true);
    setCatalogError("");
    try {
      const res = await api.get<any>("/pharmacy/medicines/");
      setMedicines(res.medicines || []);
    } catch (err: any) {
      setCatalogError(err.message || "Failed to load medicines");
    } finally {
      setCatalogLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await api.post<any>("/pharmacy/medicines/", form);
      setMessage("Medicine added successfully!");
      setForm({ name: "", generic_name: "", category: "", strength: "", form: "", hsn_code: "" });
      loadMedicines();
    } catch (err: any) {
      setError(err.message || "Failed to add medicine");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine master"
        subtitle="Manage the medicine catalog and its attributes."
      />

      {error && (
        <Alert
          variant="error"
          title="Unable to add medicine"
          description={error}
          onDismiss={() => setError("")}
        />
      )}
      {message && (
        <Alert
          variant="success"
          title="Medicine added"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      <Card
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Add medicine</h2>
            <p className="mt-0.5 text-sm text-muted">
              Register a medicine with its generic name and dispensing form.
            </p>
          </div>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3">
            <Input
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Generic name"
              value={form.generic_name}
              onChange={(e) => setForm({ ...form, generic_name: e.target.value })}
            />
            <Input
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3">
            <Input
              label="Strength"
              value={form.strength}
              onChange={(e) => setForm({ ...form, strength: e.target.value })}
            />
            <Input
              label="Form"
              value={form.form}
              onChange={(e) => setForm({ ...form, form: e.target.value })}
            />
            <Input
              label="HSN code"
              value={form.hsn_code}
              onChange={(e) => setForm({ ...form, hsn_code: e.target.value })}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={loading}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add medicine
          </Button>
        </form>
      </Card>

      <Card
        className="overflow-hidden"
        header={
          <div>
            <h2 className="text-lg font-semibold text-navy">Medicine catalog</h2>
            <p className="mt-0.5 text-sm text-muted">
              Medicines registered in the pharmacy catalog.
            </p>
          </div>
        }
      >
        {catalogLoading ? (
          <Skeleton variant="row" count={4} />
        ) : catalogError ? (
          <ErrorAlert
            title="Unable to load medicines"
            message={catalogError}
            onRetry={loadMedicines}
            onDismiss={() => setCatalogError("")}
          />
        ) : medicines.length === 0 ? (
          <EmptyState
            title="No medicines yet"
            description="Medicines added to the catalog will appear here."
            icon={<Pill className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Generic</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Strength</TableHead>
                  <TableHead>Form</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {medicines.map((medicine: any) => (
                  <TableRow key={medicine.id}>
                    <TableCell className="font-medium text-navy">
                      {medicine.name || "—"}
                    </TableCell>
                    <TableCell>{medicine.generic_name || "—"}</TableCell>
                    <TableCell>{medicine.category || "—"}</TableCell>
                    <TableCell>{medicine.strength || "—"}</TableCell>
                    <TableCell>{medicine.form || "—"}</TableCell>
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
