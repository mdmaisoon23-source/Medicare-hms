import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import { Button, Card } from "@medi-care/ui";
import { logout } from "../index";

interface AccessDeniedProps {
  onBack?: () => void;
  onSignOut?: () => void;
}

export function AccessDenied({ onBack, onSignOut }: AccessDeniedProps) {
  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut();
      return;
    }

    logout();

    if (typeof window !== "undefined") {
      window.location.assign("/login");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-danger-soft text-danger">
          <ShieldAlert className="h-8 w-8" aria-hidden="true" />
        </div>

        <h1 className="mt-6 text-2xl font-bold tracking-tight text-navy">
          Access denied
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          You don&apos;t have permission to view this page. Contact your hospital
          administrator if you believe this is an error.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="primary" className="flex-1" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to my portal
          </Button>
          <Button variant="secondary" className="flex-1" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </Card>
    </div>
  );
}
