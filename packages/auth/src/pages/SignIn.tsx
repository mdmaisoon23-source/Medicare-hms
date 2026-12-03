import * as React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@medi-care/ui";
import { Input } from "@medi-care/ui";
import { Card } from "@medi-care/ui";
import { LoginForm } from "../components/LoginForm";

interface SignInProps {
  onLogin?: (user: { role: string; email: string; name: string }) => void;
}

export function SignIn({ onLogin }: SignInProps) {
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const navigate = useNavigate();

  const handleLogin = async (data: { email: string; password: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Demo credentials
      const demoUsers: Record<string, { role: string; name: string }> = {
        "admin@medicare.com": { role: "admin", name: "Admin User" },
        "reception@medicare.com": { role: "receptionist", name: "Reception User" },
        "doctor@medicare.com": { role: "doctor", name: "Dr. Sarah Chen" },
        "pharmacist@medicare.com": { role: "pharmacist", name: "Pharmacist User" },
        "lab@medicare.com": { role: "lab_technician", name: "Lab Technician" },
        "patient@medicare.com": { role: "patient", name: "Patient User" },
      };

      const user = demoUsers[data.email];

      if (!user || data.password !== "password123") {
        setError("Invalid email or password");
        setIsLoading(false);
        return;
      }

      if (onLogin) {
        onLogin({ ...user, email: data.email });
      } else {
        // Redirect based on role
        const rolePaths: Record<string, string> = {
          admin: "/admin/dashboard",
          receptionist: "/reception/dashboard",
          doctor: "/doctor/dashboard",
          pharmacist: "/pharmacy/dashboard",
          lab_technician: "/lab/dashboard",
          patient: "/patient/dashboard",
        };
        navigate(rolePaths[user.role] || "/dashboard");
      }
    } catch {
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <div className="flex flex-col items-center justify-center p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
            <svg
              className="h-6 w-6 text-indigo-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.002 12.002 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-2.961M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <h2 className="mt-8 text-2xl font-bold text-gray-900 tracking-tight">Sign in</h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your MediCare HMS account
          </p>
        </div>
        <LoginForm
          onSubmit={handleLogin}
          isLoading={isLoading}
          error={error}
        />
      </Card>
      <p className="mt-8 text-sm text-gray-600 text-center">
        Demo credentials:{" "}
        <span className="font-medium text-indigo-600">admin@medicare.com</span>{" "}
        /{" "}
        <span className="font-medium text-indigo-600">password123</span>
      </p>
    </div>
  );
}
