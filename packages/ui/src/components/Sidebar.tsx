import * as React from "react";
import { NavLink } from "react-router-dom";

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  items: NavItem[];
  activeItem?: string;
  onItemClick?: (item: NavItem) => void;
  collapsed?: boolean;
}

export function Sidebar({ items, activeItem, onItemClick, collapsed = false }: SidebarProps) {
  return (
    <aside
      className={[
        "fixed left-0 top-0 h-full z-50 border-r border-gray-200 bg-white shadow-sm",
        collapsed ? "w-16" : "w-64",
        "transition-all duration-300",
      ].filter(Boolean).join(" ")}
    >
      <div className="flex items-center justify-between h-12 px-4 bg-gray-50">
        <span className="text-sm font-bold text-gray-900 tracking-tight">MH</span>
        {collapsed && (
          <button className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        )}
      </div>

      <nav className="px-2 py-4 space-y-1">
        {items.map((item) => {
          const isActive = activeItem === item.label;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={() => onItemClick?.(item)}
              className={({ isActive: isNavActive }) => {
                const active = isActive || isNavActive;
                return [
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                ].filter(Boolean).join(" ");
              }}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center gap-3 rounded-lg p-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 cursor-pointer">
          <svg className="flex-shrink-0 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V4M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4M4 7c0-2.21 3.582-4 8-4s8 1.79 8-4M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V4" />
          </svg>
          {!collapsed && <span>Settings</span>}
        </div>
      </div>
    </aside>
  );
}

interface TopBarProps {
  onMenuToggle?: () => void;
  user?: { name: string; email: string; avatar?: string };
  notifications?: number;
}

export function TopBar({ onMenuToggle, user, notifications }: TopBarProps) {
  return (
    <header className="h-12 border-b border-gray-200 bg-white px-6 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-sm font-semibold text-gray-900">MediCare HMS</h1>
      </div>

      <div className="flex items-center gap-4">
        <button
          className="relative rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v-3.464C6.652 6.234 12 4.984 12 3.539 12 2.091 10.803 1 9.051 1 3.246 1 1 3.246 1 5.546V11c0 3.437 2.26 6.404 5.102 7.815A2.032 2.032 0 0114 14.158V17a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v2.802c0 .744-.318 1.435-.85 1.961L19 15.848V17a2 2 0 01-2 2H5a2 2 0 01-2-2v-1a2 2 0 012-2h2.5c.448 0 .876.213 1.118.56l1.94 1.94c.25.25.378.584.378.92v.6c0 .394-.225.729-.585.896L14 18H7c-.953 0-1.73-.541-2.125-1.328L4.725 15.55A2 2 0 013 13.54V6c0-.544.279-1.017.708-1.338L5.636 4c.27-.184.597-.283.925-.283h.232c.655 0 1.253.414 1.515.959L10.5 6.691V11c0 1.537 1.248 2.787 2.803 2.996A1 1 0 0014 11c0-.544.279-1.017.708-1.338L13.636 4c.27-.184.597-.283.925-.283h.232c.655 0 1.253.414 1.515.959L17.5 6.691V17a2 2 0 01-2 2h-2a2 2 0 01-2-2v-1a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
          </svg>
          {notifications && notifications > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
          )}
        </button>
        <div className="hidden md:flex items-center gap-3 rounded-lg bg-gray-100 px-3 py-1.5">
          <img
            src={user?.avatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=user"}
            alt="User"
            className="h-8 w-8 rounded-full object-cover"
          />
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

interface BreadcrumbProps {
  items: { label: string; to?: string }[];
}

export function Breadcrumbs({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1 text-sm text-gray-500">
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
      )}
    </nav>
  );
}
