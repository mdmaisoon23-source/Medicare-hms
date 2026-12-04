import { useEffect, useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  ErrorAlert,
  Input,
  PageHeader,
  Pagination,
  Skeleton,
  StatCard,
  StatusBadge,
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@medi-care/ui";
import {
  FlaskConical,
  Layers,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/services/api";

const PAGE_SIZE = 10;

function formatPrice(value: any) {
  if (value === null || value === undefined || value === "") return "—";
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return String(value);
  return numeric.toFixed(2);
}

export default function TestCatalog() {
  const [tests, setTests] = useState<any[]>([]);
  const [testsTotal, setTestsTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const loadTests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get<any>("/lab/tests/");
      const list = Array.isArray(res) ? res : res?.tests ?? [];
      setTests(list);
      setTestsTotal(typeof res?.total === "number" ? res.total : list.length);
    } catch (err: any) {
      setError(err.message || "Failed to load tests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTests();
  }, []);

  const query = search.trim().toLowerCase();
  const filteredTests = tests.filter((test) => {
    if (!query) return true;
    return (
      String(test.name || "")
        .toLowerCase()
        .includes(query) ||
      String(test.category || "")
        .toLowerCase()
        .includes(query)
    );
  });

  const categories = new Set(
    tests
      .map((test) => test.category)
      .filter((category) => Boolean(category)),
  ).size;
  const activeTests = tests.filter((test) => test.is_active).length;

  const totalPages = Math.max(1, Math.ceil(filteredTests.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedTests = filteredTests.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Test catalog"
        subtitle="Manage laboratory tests, sample types, and reference ranges."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={loadTests}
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
              title="Total tests"
              value={testsTotal}
              icon={<FlaskConical className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Categories"
              value={categories}
              icon={<Layers className="h-5 w-5" aria-hidden="true" />}
            />
            <StatCard
              title="Active tests"
              value={activeTests}
              icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            />
          </div>
        )
      )}

      <div className="sm:w-80">
        <Input
          placeholder="Search tests by name or category..."
          aria-label="Search tests"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </div>

      <Card
        className="overflow-hidden"
        header={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-navy">Test catalog</h2>
              <p className="mt-0.5 text-sm text-muted">
                Laboratory tests available in this workspace.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <Search className="h-4 w-4" aria-hidden="true" />
              {filteredTests.length} shown
            </span>
          </div>
        }
        footer={
          !loading && !error && filteredTests.length > 0 ? (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filteredTests.length}
              pageSize={PAGE_SIZE}
            />
          ) : undefined
        }
      >
        {loading ? (
          <Skeleton variant="row" count={5} />
        ) : error ? (
          <ErrorAlert
            title="Unable to load tests"
            message={error}
            onRetry={loadTests}
            onDismiss={() => setError("")}
          />
        ) : filteredTests.length === 0 ? (
          <EmptyState
            title={tests.length === 0 ? "No tests in the catalog" : "No matching tests"}
            description={
              tests.length === 0
                ? "Laboratory tests will appear here once they are added."
                : "Try a different test name or category."
            }
            icon={<FlaskConical className="h-6 w-6" aria-hidden="true" />}
          />
        ) : (
          <div className="-mx-5 -my-5 sm:-mx-6 sm:-my-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Test</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Sample type</TableHead>
                  <TableHead>Reference range</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <tbody>
                {pagedTests.map((test: any) => (
                  <TableRow key={test.id}>
                    <TableCell className="font-medium text-navy">
                      {test.name || "—"}
                    </TableCell>
                    <TableCell>{test.category || "—"}</TableCell>
                    <TableCell>{test.sample_type || "—"}</TableCell>
                    <TableCell>{test.normal_range || "—"}</TableCell>
                    <TableCell>{test.unit || "—"}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatPrice(test.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={test.is_active ? "active" : "inactive"} />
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
