import * as React from "react";
import { Button } from "@medi-care/ui";
import { Card } from "@medi-care/ui";

export default function AccessDenied() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <Card className="w-full max-w-md p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 mb-6">
          <span className="text-red-600 text-2xl">!</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-600">
          You don&rsquo;t have permission to view this page. Please contact your administrator if you believe this is an error.
        </p>
        <div className="mt-6">
          <Button variant="outline" onClick={() => window.history.back()}>
            Go Back
          </Button>
        </div>
      </Card>
    </div>
  );
}
