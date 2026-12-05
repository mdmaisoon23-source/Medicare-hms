import { DEFAULT_BRANDING } from "@medi-care/types";

export const TENANT_STORAGE_KEY = "hms.tenant";
export const TENANT_CODE_PATTERN = /^[a-z0-9-]{2,32}$/;

export interface TenantStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type TenantSource = "host" | "saved" | "default";

export interface ResolveTenantInput {
  host?: string | null;
  savedCode?: string | null;
  defaultCode?: string | null;
  /** Optional hostname -> hospital code map for known custom domains. */
  customDomains?: Record<string, string> | null;
}

export interface TenantResolution {
  code: string | null;
  host: string | null;
  source: TenantSource;
}

export interface TenantHintOptions {
  search?: string;
  storage?: TenantStorage | null;
  history?: { replaceState: (...args: any[]) => void; state?: unknown } | null;
  location?: { pathname?: string; hash?: string } | null;
}

export function isValidTenantCode(value: unknown): value is string {
  return typeof value === "string" && TENANT_CODE_PATTERN.test(value);
}

export function normalizeTenantCode(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeHost(host?: string | null): string | null {
  if (!host) return null;
  let normalized = host.trim().toLowerCase();
  if (normalized.includes("://")) {
    try {
      normalized = new URL(normalized).hostname;
    } catch {
      // fall through to the simple cleanup below
    }
  }
  if (!normalized.startsWith("[") && normalized.includes(":")) {
    normalized = normalized.split(":")[0];
  }
  normalized = normalized.replace(/\.$/, "");
  return normalized.length > 0 ? normalized : null;
}

function validSavedCode(value?: string | null): string | null {
  const normalized = normalizeTenantCode(value);
  return normalized && isValidTenantCode(normalized) ? normalized : null;
}

/**
 * Pure tenant precedence: a known custom-domain host wins, then a saved
 * tenant code, then the default tenant.
 */
export function resolveTenant(
  input: ResolveTenantInput = {}
): TenantResolution {
  const host = normalizeHost(input.host);
  const hostCode = host
    ? validSavedCode(input.customDomains?.[host])
    : null;

  if (hostCode) {
    return { code: hostCode, host, source: "host" };
  }

  const savedCode = validSavedCode(input.savedCode);
  if (savedCode) {
    return { code: savedCode, host, source: "saved" };
  }

  const defaultCode =
    input.defaultCode === undefined
      ? DEFAULT_BRANDING.hospitalCode
      : input.defaultCode;

  return {
    code: validSavedCode(defaultCode),
    host,
    source: "default",
  };
}

/** Parse and validate the `?h=` onboarding hint from a query string. */
export function parseTenantHint(search?: string | null): string | null {
  if (!search) return null;
  const query = search.startsWith("?") ? search.slice(1) : search;
  try {
    const params = new URLSearchParams(query);
    return validSavedCode(params.get("h"));
  } catch {
    return null;
  }
}

function getStorage(): TenantStorage | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

export function readSavedTenant(
  storage: TenantStorage | null | undefined = getStorage()
): string | null {
  if (!storage) return null;
  try {
    return validSavedCode(storage.getItem(TENANT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveTenantCode(
  code?: string | null,
  storage: TenantStorage | null | undefined = getStorage()
): string | null {
  const normalized = validSavedCode(code);
  if (!normalized || !storage) return normalized;
  try {
    storage.setItem(TENANT_STORAGE_KEY, normalized);
  } catch {
    // storage may be unavailable in private mode; the hint still works.
  }
  return normalized;
}

export function clearTenantHint(
  storage: TenantStorage | null | undefined = getStorage()
): void {
  if (!storage) return;
  try {
    storage.removeItem(TENANT_STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
}

/**
 * Browser-facing hint resolver: `?h=` wins over the stored code, and the
 * URL is cleaned with history.replaceState after a valid hint is consumed.
 */
export function resolveTenantHint(
  options: TenantHintOptions = {}
): string | null {
  const storage =
    options.storage !== undefined ? options.storage : getStorage();
  const search =
    options.search !== undefined
      ? options.search
      : typeof window !== "undefined"
        ? window.location.search
        : "";

  const urlCode = parseTenantHint(search);
  if (urlCode) {
    saveTenantCode(urlCode, storage);
    stripTenantHint(search, options);
    return urlCode;
  }

  return readSavedTenant(storage);
}

function stripTenantHint(search: string, options: TenantHintOptions): void {
  const history =
    options.history !== undefined
      ? options.history
      : typeof window !== "undefined"
        ? window.history
        : null;
  if (!history) return;

  const location =
    options.location !== undefined
      ? options.location
      : typeof window !== "undefined"
        ? window.location
        : null;
  if (!location) return;

  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search
    );
    params.delete("h");
    const query = params.toString();
    const next = `${location.pathname ?? "/"}${query ? `?${query}` : ""}${
      location.hash ?? ""
    }`;
    history.replaceState(history.state ?? null, "", next);
  } catch {
    // URL cleanup is best-effort only.
  }
}
