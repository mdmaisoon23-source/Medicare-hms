import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Input,
  PageHeader,
  Textarea,
} from "@medi-care/ui";
import {
  CheckCircle2,
  ClipboardCheck,
  Save,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/services/api";

export default function ResultEntry() {
  const [form, setForm] = useState({
    order_id: "",
    result_value: "",
    verified_by: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const result = await api.patch<any>(
        `/lab/orders/${form.order_id}/result`,
        {
          result_value: form.result_value,
          verified_by: form.verified_by,
        },
      );
      setMessage(`Result entered! Status: ${result.status}`);
      setForm({ order_id: "", result_value: "", verified_by: "" });
    } catch (err: any) {
      setError(err.message || "Failed to enter result");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Result entry"
        subtitle="Enter and verify laboratory results."
      />

      {error && (
        <Alert
          variant="error"
          title="Unable to submit result"
          description={error}
          onDismiss={() => setError("")}
        />
      )}
      {message && (
        <Alert
          variant="success"
          title="Result submitted"
          description={message}
          onDismiss={() => setMessage("")}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Result details
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Record the verified result against a laboratory order.
              </p>
            </div>
          }
        >
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <Input
                label="Lab order ID"
                value={form.order_id}
                onChange={(e) =>
                  setForm({ ...form, order_id: e.target.value })
                }
                required
              />
              <Input
                label="Verified by (lab tech ID)"
                value={form.verified_by}
                onChange={(e) =>
                  setForm({ ...form, verified_by: e.target.value })
                }
                required
              />
            </div>
            <Textarea
              label="Result value"
              value={form.result_value}
              onChange={(e) =>
                setForm({ ...form, result_value: e.target.value })
              }
              required
            />
            <Button
              type="submit"
              variant="primary"
              className="w-full sm:w-auto"
              isLoading={loading}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Enter result
            </Button>
          </form>
        </Card>

        <Card
          header={
            <div>
              <h2 className="text-lg font-semibold text-navy">
                Submission guidance
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                What happens when you submit
              </p>
            </div>
          }
        >
          <ol className="space-y-5">
            <li className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy">
                  Enter the result
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Add the result value for the lab order and the ID of the
                  verifying lab technician.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy">
                  Verified automatically
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  The verified technician is recorded against the result when
                  it is submitted.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-navy">
                  Order marked completed
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Submitting marks the laboratory order as completed. The form
                  resets so you can enter the next result.
                </p>
              </div>
            </li>
          </ol>
        </Card>
      </div>
    </div>
  );
}
