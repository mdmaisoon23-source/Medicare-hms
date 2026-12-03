import * as React from "react";
import { Button } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

interface AccessDeniedProps {
  onBack?: () => void;
}

export function AccessDenied({ onBack }: AccessDeniedProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <div className="flex flex-col items-center justify-center p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4.938c.966 1.372 2.415 2.123 4.038 2.123a3.002 3.002 0 003-3.965C8.258 9.635 8 9.078 8 8.5c0-1.176.498-2.228 1.29-2.886A3.002 3.002 0 019.75 5.106c.966-.567 1.977-.885 3.05-.885 1.074 0 2.087.315 3.05.885.796.658 1.29 1.71 1.29 2.886c0 .578-.258 1.135-.65 1.604-.796.658-1.29 1.71-1.29 2.886a3.002 3.002 0 01-1.958 2.347c-.465.357-.989.598-1.595.598-1.623 0-3.071-.757-4.038-2.123A3.002 3.002 0 017 9.5c0-1.176.498-2.228 1.29-2.886A3.002 3.002 0 016.25 5.106c.966-.567 1.977-.885 3.05-.885 1.074 0 2.087.315 3.05.885.796.658 1.29 1.71 1.29 2.886c0 .578-.258 1.135-.65 1.604-.796.658-1.29 1.71-1.29 2.886a3.002 3.002 0 01-1.958 2.347c-.465.357-.989.598-1.595.598c-1.623 0-3.071-.757-4.038-2.123A3.002 3.002 0 017 9.5c0-1.176.498-2.228 1.29-2.886A3.002 3.002 0 016.25 5.106c.966-.567 1.977-.885 3.05-.885 1.074 0 2.087.315 3.05.885.796.658 1.29 1.71 1.29 2.886c0 .578-.258 1.135-.65 1.604-.796.658-1.29 1.71-1.29 2.886a3.002 3.002 0 01-1.958 2.347c-.465.357-.989.598-1.595.598c-1.623 0-3.071-.757-4.038-2.123A3.002 3.002 0 017 9.5c0-1.176.498-2.228 1.29-2.886A3.002 3.002 0 016.25 5.106c.966-.567 1.977-.885 3.05-.885 1.074 0 2.087.315 3.05.885.796.658 1.29 1.71 1.29 2.886c0 .578-.258 1.135-.65 1.604-.796.658-1.29 1.71-1.29 2.886a3.002 3.002 0 01-1.958 2.347c-.465.357-.989.598-1.595.598c-1.623 0-3.071-.757-4.038-2.123A3.002 3.002 0 017 9.5c0-1.176.498-2.228 1.29-2.886" />
              </svg>
            </div>
          <h2 className="mt-8 text-2xl font-bold text-gray-900">Access Denied</h2>
          <p className="mt-2 text-sm text-gray-600">
            You don&rsquo;t have permission to view this page. Please contact your administrator if you believe this is an error.
          </p>
        </div>
        <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <Button variant="outline" onClick={onBack}>
            Go back
          </Button>
        </div>
      </Card>
    </div>
  );
}
