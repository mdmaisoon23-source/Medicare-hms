import * as React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Calendar,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeft,
  PanelLeftClose,
  Plus,
  Search,
} from "lucide-react";
import { Avatar } from "./Avatar";
import { BrandLogo } from "../branding/BrandLogo";
import { isDefaultBranding } from "../branding/defaultBranding";
import { useBranding } from "../branding/useBranding";

export interface NavItem {
  label: string;
  to: string;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
}

export interface AppShellProps {
  portalName: string;
  roleLabel: string;
  navItems: NavItem[];
  user?: {
    full_name?: string;
    name?: string;
    email?: string;
    role?: string;
  } | null;
  onLogout: () => void;
  footerTitle?: string;
  footerSubtitle?: string;
  children: React.ReactNode;
  className?: string;
}

function renderNavIcon(icon: NavItem["icon"]) {
  if (!icon) return null;
  const isComponent =
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && !React.isValidElement(icon) && "$$typeof" in (icon as object));
  if (isComponent) {
    const Icon = icon as React.ComponentType<{ className?: string }>;
    return <Icon className="h-5 w-5" aria-hidden="true" />;
  }
  return <>{icon}</>;
}

function formatPathSegment(segment: string): string {
  return decodeURIComponent(segment)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getCurrentPage(pathname: string, navItems: NavItem[]): string {
  const matches = navItems.filter((item) => {
    if (item.to === "/") return pathname === "/";
    return pathname === item.to || pathname.startsWith(`${item.to}/`);
  });

  if (matches.length === 0) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length > 0) {
      return formatPathSegment(segments[segments.length - 1]);
    }
    return navItems[0]?.label ?? "Dashboard";
  }

  return matches.reduce((longest, item) =>
    item.to.length > longest.to.length ? item : longest,
  ).label;
}

export function AppShell({
  portalName,
  roleLabel,
  navItems,
  user,
  onLogout,
  footerTitle,
  footerSubtitle,
  children,
  className,
}: AppShellProps) {
  const branding = useBranding();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const displayName =
    user?.full_name || user?.name || user?.email || "User";
  const appName = branding.appName;
  const tagline = branding.tagline ?? "Hospital Management";
  const resolvedFooterTitle =
    footerTitle ??
    (isDefaultBranding(branding)
      ? "MEDICARE CENTRAL"
      : branding.shortName.toUpperCase());
  const resolvedFooterSubtitle =
    footerSubtitle ??
    branding.footerText ??
    (isDefaultBranding(branding)
      ? "Main hospital campus"
      : branding.tagline ?? "Hospital Management");
  const role = user?.role || roleLabel;
  const currentPage = getCurrentPage(pathname, navItems);
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div
      className={["min-h-screen bg-page", className]
        .filter(Boolean)
        .join(" ")}
    >
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 cursor-default bg-navy/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-white transition-all duration-200 ease-out",
          "w-64",
          collapsed ? "lg:w-[72px]" : "lg:w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div
          className={[
            "flex h-16 shrink-0 items-center gap-3 border-b border-border px-4",
            collapsed ? "lg:justify-center lg:px-0" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <BrandLogo
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm"
            defaultMark={
              <Plus
                className="h-5 w-5"
                strokeWidth={3}
                aria-hidden="true"
              />
            }
          />
          <div className={collapsed ? "min-w-0 lg:hidden" : "min-w-0"}>
            <p className="truncate text-base font-bold leading-tight text-navy">
              {appName}
            </p>
            <p className="truncate text-[10px] font-semibold uppercase leading-tight tracking-[0.16em] text-muted">
              {tagline}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          <p
            className={[
              "px-3 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted",
              collapsed ? "lg:hidden" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {roleLabel}
          </p>
          <nav aria-label={`${portalName} navigation`} className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={`${item.label}-${item.to}`}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  [
                    "group flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-soft text-accent-dark"
                      : "text-muted hover:bg-page hover:text-navy",
                    collapsed ? "lg:justify-center lg:px-0" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")
                }
              >
                {item.icon && (
                  <span className="shrink-0 text-current">
                    {renderNavIcon(item.icon)}
                  </span>
                )}
                <span
                  className={[
                    "truncate",
                    collapsed ? "lg:hidden" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {item.label}
                </span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="shrink-0 border-t border-border p-3">
          <div
            className={[
              "rounded-xl bg-page p-3",
              collapsed ? "lg:hidden" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <p className="truncate text-xs font-semibold text-navy">
              {resolvedFooterTitle}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-muted">
              {resolvedFooterSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className={[
              "mt-2 hidden h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-page hover:text-navy lg:flex",
              collapsed ? "lg:justify-center lg:px-0" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : undefined}
          >
            {collapsed ? (
              <PanelLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <PanelLeftClose
                className="h-5 w-5 shrink-0"
                aria-hidden="true"
              />
            )}
            <span className={collapsed ? "lg:hidden" : ""}>
              Collapse sidebar
            </span>
          </button>
        </div>
      </aside>

      <div
        className={[
          "flex min-h-screen flex-col transition-[padding] duration-200 ease-out",
          collapsed ? "lg:pl-[72px]" : "lg:pl-64",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-page hover:text-navy lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="relative hidden w-full max-w-md sm:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search patients, records, or actions..."
              aria-label="Search patients, records, or actions"
              title="Search coming soon"
              disabled
              className="h-10 w-full rounded-[10px] border border-transparent bg-page pl-9 pr-16 text-sm text-navy placeholder:text-muted focus:border-accent focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-white px-1.5 py-0.5 text-[10px] font-medium text-muted md:inline-flex">
              ⌘ K
            </kbd>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden min-w-0 items-center gap-3 md:flex">
              <Avatar name={displayName} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight text-navy">
                  {displayName}
                </p>
                <span className="mt-0.5 inline-flex max-w-full truncate rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-dark">
                  {role}
                </span>
              </div>
            </div>

            <Avatar
              name={displayName}
              size="md"
              className="md:hidden"
            />

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] border border-border bg-white px-3 text-sm font-medium text-slate transition-colors hover:bg-page hover:text-navy"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-sm text-muted"
            >
              <span>Workspace</span>
              <ChevronRight
                className="h-3.5 w-3.5 text-muted"
                aria-hidden="true"
              />
              <span>{portalName}</span>
              <ChevronRight
                className="h-3.5 w-3.5 text-muted"
                aria-hidden="true"
              />
              <span className="font-semibold text-navy">{currentPage}</span>
            </nav>

            <div className="flex items-center gap-2 text-sm text-muted">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{today}</span>
            </div>
          </div>

          <div className="min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
