import * as React from "react";
import { Card } from "./Card";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon?: React.ReactNode;
}

export function StatCard({
  title,
  value,
  change,
  changeType,
  icon,
}: StatCardProps) {
  const changeStyles = {
    positive: "text-green-600 bg-green-50",
    negative: "text-red-600 bg-red-50",
    neutral: "text-gray-600 bg-gray-50",
  };

  return (
    <Card className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
          {change && changeType && (
            <p className={`text-xs font-medium ${changeStyles[changeType]}`}>
              {change}
            </p>
          )}
        </div>
        {icon && <div className="rounded-lg bg-gray-100 p-3">{icon}</div>}
      </div>
    </Card>
  );
}
