import * as React from "react";
import { X } from "lucide-react";

interface ToastProps {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive" | "success";
  onClose: () => void;
}

const variants = {
  default: "bg-white border border-gray-200 text-gray-900",
  destructive: "bg-red-50 border border-red-200 text-red-900",
  success: "bg-green-50 border border-green-200 text-green-900",
};

export function Toast({ id, title, description, variant = "default", onClose }: ToastProps) {
  return (
    <div
      className={[
        "flex items-start justify-between p-4 rounded-xl border shadow-lg",
        variants[variant],
      ].filter(Boolean).join(" ")}
      role="alert"
    >
      <div className="flex-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && <p className="text-sm text-opacity-70 mt-1">{description}</p>}
      </div>
      <button
        onClick={onClose}
        className="ml-2 inline-flex items-center justify-center rounded-md p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastProps[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="fixed top-0 right-0 z-50 p-4 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto w-full max-w-sm">
          <Toast {...toast} onClose={() => onDismiss(toast.id)} />
        </div>
      ))}
    </div>
  );
}
