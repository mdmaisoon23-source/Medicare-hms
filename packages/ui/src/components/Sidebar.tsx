import * as React from "react";
import { NavLink } from "react-router-dom";

interface TabsProps {
  items: { label: string; to?: string }[];
}

export function Breadcrumbs({ items }: TabsProps) {
  return (
    <div className="flex items-center gap-1 text-sm text-gray-500">
      {items.map((item, index) => (
        <React.Fragment key={item.label}>
          {index > 0 && <span className="px-1">/</span>}
          {item.to ? (
            <NavLink to={item.to} className="text-gray-600 hover:text-indigo-600">
              {item.label}
            </NavLink>
          ) : (
            <span className="text-gray-900 font-medium">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
