import type {
  BrandingApiResponse,
  BrandingConfig,
} from "@medi-care/types";

export const BRANDING_CACHE_PREFIX = "hms.branding.v1:";
export const BRANDING_FRESH_TTL_MS = 5 * 60 * 1000;
export const BRANDING_HARD_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const DEFAULT_API_BASE_URL =
  (import.meta as any).env?.VITE_API_URL || "http://localhost:8000/api/v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface BrandingCacheEntry {
  config: BrandingConfig;
  etag: string | null;
  fetchedAt: number;
}

export type BrandingFetchStatus =
  | "ok"
  | "not_modified"
  | "not_found"
  | "error";

export interface BrandingFetchResult {
  status: BrandingFetchStatus;
  config?: BrandingConfig;
  etag?: string | null;
  fetchedAt?: number;
  fromCache?: boolean;
}

export interface FetchBrandingOptions {
  code?: string | null;
  host?: string | null;
  etag?: string | null;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  storage?: StorageLike | null;
  now?: number;
  force?: boolean;
}

interface CacheAccessOptions {
  storage?: StorageLike | null;
  now?: number;
}

export function getLocalStorage(): StorageLike | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage;
  } catch {
    return null;
  }
}

function resolveStorage(options: CacheAccessOptions): StorageLike | null {
  if (options.storage !== undefined) return options.storage;
  return getLocalStorage();
}

export function normalizeTenantCode(code?: string | null): string | null {
  if (!code) return null;
  const normalized = code.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

export function brandingCacheKey(code?: string | null): string {
  return `${BRANDING_CACHE_PREFIX}${normalizeTenantCode(code) ?? "default"}`;
}

export function isBrandingCacheFresh(
  entry: BrandingCacheEntry,
  now: number = Date.now()
): boolean {
  return now - entry.fetchedAt < BRANDING_FRESH_TTL_MS;
}

export function isBrandingCacheExpired(
  entry: BrandingCacheEntry,
  now: number = Date.now()
): boolean {
  return now - entry.fetchedAt >= BRANDING_HARD_TTL_MS;
}

export function readBrandingCache(
  code?: string | null,
  options: CacheAccessOptions = {}
): BrandingCacheEntry | null {
  const storage = resolveStorage(options);
  if (!storage) return null;

  const key = brandingCacheKey(code);
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BrandingCacheEntry;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.fetchedAt !== "number" ||
      !parsed.config ||
      typeof parsed.config !== "object"
    ) {
      storage.removeItem(key);
      return null;
    }
    const now = options.now ?? Date.now();
    if (isBrandingCacheExpired(parsed, now)) {
      storage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    try {
      storage.removeItem(key);
    } catch {
      // ignore storage failures
    }
    return null;
  }
}

export function writeBrandingCache(
  code: string | null | undefined,
  entry: BrandingCacheEntry,
  options: CacheAccessOptions = {}
): void {
  const storage = resolveStorage(options);
  if (!storage) return;
  try {
    storage.setItem(brandingCacheKey(code), JSON.stringify(entry));
  } catch {
    // Quota errors / private mode must never break the app.
  }
}

export function clearBrandingCache(
  code?: string | null,
  options: CacheAccessOptions = {}
): void {
  const storage = resolveStorage(options);
  if (!storage) return;
  try {
    storage.removeItem(brandingCacheKey(code));
  } catch {
    // ignore storage failures
  }
}

export function mapBrandingResponse(
  raw: BrandingApiResponse
): BrandingConfig {
  const value = raw as BrandingApiResponse & {
    hospitalCode?: string;
    appName?: string;
    shortName?: string;
    footerText?: string | null;
    supportEmail?: string | null;
    supportPhone?: string | null;
    primary_color?: string | null;
    secondary_color?: string | null;
    logo_url?: string | null;
    logo_dark_url?: string | null;
    favicon_url?: string | null;
    login_art_url?: string | null;
    colors?: { primary?: string | null; secondary?: string | null };
    assets?: {
      logoUrl?: string | null;
      logoDarkUrl?: string | null;
      faviconUrl?: string | null;
      loginArtUrl?: string | null;
    };
  };

  return {
    hospitalCode: value.hospital_code ?? value.hospitalCode ?? "",
    version: value.version ?? 0,
    appName: value.app_name ?? value.appName ?? "",
    shortName: value.short_name ?? value.shortName ?? "",
    tagline: value.tagline ?? null,
    footerText: value.footer_text ?? value.footerText ?? null,
    supportEmail: value.support_email ?? value.supportEmail ?? null,
    supportPhone: value.support_phone ?? value.supportPhone ?? null,
    colors: {
      primary:
        value.primary_color ?? value.colors?.primary ?? null,
      secondary:
        value.secondary_color ?? value.colors?.secondary ?? null,
    },
    assets: {
      logoUrl: value.logo_url ?? value.assets?.logoUrl ?? null,
      logoDarkUrl: value.logo_dark_url ?? value.assets?.logoDarkUrl ?? null,
      faviconUrl: value.favicon_url ?? value.assets?.faviconUrl ?? null,
      loginArtUrl: value.login_art_url ?? value.assets?.loginArtUrl ?? null,
    },
  };
}

function buildBrandingUrl(
  baseUrl: string,
  code: string | null,
  host: string | null
): string {
  const base = baseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams();
  if (host) params.set("host", host);
  if (code) params.set("code", code);
  const query = params.toString();
  return `${base}/public/branding${query ? `?${query}` : ""}`;
}

function cachedResult(entry: BrandingCacheEntry): BrandingFetchResult {
  return {
    status: "ok",
    config: entry.config,
    etag: entry.etag,
    fetchedAt: entry.fetchedAt,
    fromCache: true,
  };
}

/**
 * Fetch branding using an ETag plus a three-tier cache.
 *
 * The cached value is returned without touching the network while it is
 * younger than five minutes. After that it is revalidated with
 * If-None-Match, and it is hard-expired after seven days.
 */
export async function fetchBranding(
  options: FetchBrandingOptions = {}
): Promise<BrandingFetchResult> {
  const now = options.now ?? Date.now();
  const storage =
    options.storage === undefined ? getLocalStorage() : options.storage;
  const code = normalizeTenantCode(options.code);
  const host = options.host?.trim() || null;

  const cached = readBrandingCache(code, { storage, now });
  if (cached && !options.force && isBrandingCacheFresh(cached, now)) {
    return cachedResult(cached);
  }

  const etag = options.etag ?? cached?.etag ?? null;
  const fetchImpl =
    options.fetchImpl ?? (typeof fetch !== "undefined" ? fetch : undefined);
  if (!fetchImpl) {
    return {
      status: "error",
      config: cached?.config,
      etag: cached?.etag ?? etag,
      fetchedAt: cached?.fetchedAt,
      fromCache: Boolean(cached),
    };
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  if (etag) headers["If-None-Match"] = etag;

  try {
    const response = await fetchImpl(
      buildBrandingUrl(
        options.baseUrl ?? DEFAULT_API_BASE_URL,
        code,
        host
      ),
      { method: "GET", headers }
    );

    if (response.status === 304) {
      if (!cached) {
        return { status: "not_modified", etag, fromCache: false };
      }
      const refreshed: BrandingCacheEntry = {
        config: cached.config,
        etag: response.headers.get("etag") ?? cached.etag ?? etag,
        fetchedAt: now,
      };
      writeBrandingCache(code, refreshed, { storage });
      return {
        status: "not_modified",
        config: refreshed.config,
        etag: refreshed.etag,
        fetchedAt: refreshed.fetchedAt,
        fromCache: true,
      };
    }

    if (response.status === 404) {
      clearBrandingCache(code, { storage });
      return { status: "not_found", fromCache: false };
    }

    if (!response.ok) {
      return {
        status: "error",
        config: cached?.config,
        etag: cached?.etag ?? etag,
        fetchedAt: cached?.fetchedAt,
        fromCache: Boolean(cached),
      };
    }

    const raw = (await response.json()) as BrandingApiResponse;
    const config = mapBrandingResponse(raw);
    const responseEtag = response.headers.get("etag") ?? etag ?? null;
    const entry: BrandingCacheEntry = {
      config,
      etag: responseEtag,
      fetchedAt: now,
    };
    writeBrandingCache(code, entry, { storage });

    return {
      status: "ok",
      config,
      etag: responseEtag,
      fetchedAt: now,
      fromCache: false,
    };
  } catch {
    return {
      status: "error",
      config: cached?.config,
      etag: cached?.etag ?? etag,
      fetchedAt: cached?.fetchedAt,
      fromCache: Boolean(cached),
    };
  }
}
