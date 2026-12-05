import { describe, expect, it, vi } from "vitest";
import type { BrandingApiResponse } from "@medi-care/types";
import {
  BRANDING_FRESH_TTL_MS,
  BRANDING_HARD_TTL_MS,
  brandingCacheKey,
  clearBrandingCache,
  fetchBranding,
  isBrandingCacheExpired,
  isBrandingCacheFresh,
  mapBrandingResponse,
  readBrandingCache,
  writeBrandingCache,
  type StorageLike,
} from "./branding";

const RAW: BrandingApiResponse = {
  hospital_code: "medicare",
  version: 3,
  app_name: "MediCare HMS",
  short_name: "MediCare",
  tagline: "Care, close to home",
  footer_text: "Main campus",
  support_email: "help@example.com",
  support_phone: "+1 555 0100",
  primary_color: "#0E9F9A",
  secondary_color: "#475569",
  logo_url: "/public/branding/assets/logo?v=abc12345",
  logo_dark_url: null,
  favicon_url: "/public/branding/assets/fav?v=def67890",
  login_art_url: null,
};

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function response(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  if (status === 304) {
    return new Response(null, { status, headers });
  }
  return new Response(JSON.stringify(body), { status, headers });
}

describe("mapBrandingResponse", () => {
  it("maps every snake_case field to the camelCase contract", () => {
    expect(mapBrandingResponse(RAW)).toEqual({
      hospitalCode: "medicare",
      version: 3,
      appName: "MediCare HMS",
      shortName: "MediCare",
      tagline: "Care, close to home",
      footerText: "Main campus",
      supportEmail: "help@example.com",
      supportPhone: "+1 555 0100",
      colors: { primary: "#0E9F9A", secondary: "#475569" },
      assets: {
        logoUrl: "/public/branding/assets/logo?v=abc12345",
        logoDarkUrl: null,
        faviconUrl: "/public/branding/assets/fav?v=def67890",
        loginArtUrl: null,
      },
    });
  });

  it("normalises missing optional values to null", () => {
    const mapped = mapBrandingResponse({
      ...RAW,
      tagline: undefined as unknown as null,
      primary_color: null,
      secondary_color: null,
    });
    expect(mapped.tagline).toBeNull();
    expect(mapped.colors).toEqual({ primary: null, secondary: null });
  });
});

describe("branding cache TTL", () => {
  it("uses a code-scoped key with a default bucket", () => {
    expect(brandingCacheKey("CityCare")).toBe("hms.branding.v1:citycare");
    expect(brandingCacheKey(null)).toBe("hms.branding.v1:default");
  });

  it("is fresh before 5 minutes and stale before the 7 day hard expiry", () => {
    const storage = memoryStorage();
    const fetchedAt = 1_000_000;
    writeBrandingCache(
      "medicare",
      { config: mapBrandingResponse(RAW), etag: '"abc"', fetchedAt },
      { storage }
    );

    const fresh = readBrandingCache("medicare", {
      storage,
      now: fetchedAt + BRANDING_FRESH_TTL_MS - 1,
    });
    expect(fresh).not.toBeNull();
    expect(isBrandingCacheFresh(fresh!, fetchedAt + BRANDING_FRESH_TTL_MS - 1)).toBe(true);

    const stale = readBrandingCache("medicare", {
      storage,
      now: fetchedAt + BRANDING_FRESH_TTL_MS + 1,
    });
    expect(stale).not.toBeNull();
    expect(isBrandingCacheFresh(stale!, fetchedAt + BRANDING_FRESH_TTL_MS + 1)).toBe(false);
    expect(isBrandingCacheExpired(stale!, fetchedAt + BRANDING_FRESH_TTL_MS + 1)).toBe(false);
  });

  it("hard-expires and removes entries after 7 days", () => {
    const storage = memoryStorage();
    const fetchedAt = 5_000_000;
    writeBrandingCache(
      "medicare",
      { config: mapBrandingResponse(RAW), etag: '"abc"', fetchedAt },
      { storage }
    );

    expect(
      readBrandingCache("medicare", {
        storage,
        now: fetchedAt + BRANDING_HARD_TTL_MS,
      })
    ).toBeNull();
    expect(storage.data.has(brandingCacheKey("medicare"))).toBe(false);
  });

  it("ignores corrupt cache entries instead of throwing", () => {
    const storage = memoryStorage();
    storage.setItem(brandingCacheKey("medicare"), "{not-json");
    expect(readBrandingCache("medicare", { storage })).toBeNull();
    expect(storage.data.has(brandingCacheKey("medicare"))).toBe(false);
  });
});

describe("fetchBranding", () => {
  it("returns fresh cache without calling the network", async () => {
    const storage = memoryStorage();
    const now = 10_000_000;
    const config = mapBrandingResponse(RAW);
    writeBrandingCache(
      "medicare",
      { config, etag: '"cached"', fetchedAt: now },
      { storage }
    );
    const fetchImpl = vi.fn();

    const result = await fetchBranding({
      code: "medicare",
      storage,
      now: now + 1000,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(fetchImpl).not.toHaveBeenCalled();
    expect(result.status).toBe("ok");
    expect(result.fromCache).toBe(true);
    expect(result.config).toEqual(config);
  });

  it("sends If-None-Match and handles a 304 while refreshing fetchedAt", async () => {
    const storage = memoryStorage();
    const fetchedAt = 20_000_000;
    const now = fetchedAt + BRANDING_FRESH_TTL_MS + 1;
    writeBrandingCache(
      "medicare",
      { config: mapBrandingResponse(RAW), etag: '"v1"', fetchedAt },
      { storage }
    );
    const fetchImpl = vi.fn(async () =>
      response(null, 304, { etag: '"v1"' })
    );

    const result = await fetchBranding({
      code: "medicare",
      host: "hms.example.com",
      storage,
      now,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [
      string,
      RequestInit
    ];
    expect(url).toBe(
      "http://localhost:8000/api/v1/public/branding?host=hms.example.com&code=medicare"
    );
    expect((init.headers as Record<string, string>)["If-None-Match"]).toBe('"v1"');
    expect(result.status).toBe("not_modified");
    expect(result.config).toEqual(mapBrandingResponse(RAW));

    const refreshed = readBrandingCache("medicare", { storage, now });
    expect(refreshed?.fetchedAt).toBe(now);
  });

  it("stores a 200 response with the server ETag", async () => {
    const storage = memoryStorage();
    const now = 30_000_000;
    const fetchImpl = vi.fn(async () =>
      response(RAW, 200, { etag: '"new-etag"' })
    );

    const result = await fetchBranding({
      code: "medicare",
      storage,
      now,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(result.status).toBe("ok");
    expect(result.etag).toBe('"new-etag"');
    expect(readBrandingCache("medicare", { storage, now })?.config).toEqual(
      mapBrandingResponse(RAW)
    );
  });

  it("returns not_found and clears the cache on 404", async () => {
    const storage = memoryStorage();
    const now = 40_000_000;
    writeBrandingCache(
      "gone",
      { config: mapBrandingResponse(RAW), etag: '"old"', fetchedAt: now },
      { storage }
    );
    const fetchImpl = vi.fn(async () => response({ detail: "missing" }, 404));

    const result = await fetchBranding({
      code: "gone",
      storage,
      now: now + BRANDING_FRESH_TTL_MS + 1,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(result.status).toBe("not_found");
    expect(readBrandingCache("gone", { storage })).toBeNull();
  });

  it("still fetches when localStorage is unavailable", async () => {
    const fetchImpl = vi.fn(async () => response(RAW, 200, { etag: '"e"' }));
    const result = await fetchBranding({
      code: "medicare",
      storage: null,
      now: 50_000_000,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(result.status).toBe("ok");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("keeps stale cache on a network error", async () => {
    const storage = memoryStorage();
    const fetchedAt = 60_000_000;
    const config = mapBrandingResponse(RAW);
    writeBrandingCache(
      "medicare",
      { config, etag: '"v1"', fetchedAt },
      { storage }
    );
    const fetchImpl = vi.fn(async () => {
      throw new Error("offline");
    });

    const result = await fetchBranding({
      code: "medicare",
      storage,
      now: fetchedAt + BRANDING_FRESH_TTL_MS + 1,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(result.status).toBe("error");
    expect(result.fromCache).toBe(true);
    expect(result.config).toEqual(config);
  });

  it("clears a cache entry without throwing when storage is absent", () => {
    expect(() => clearBrandingCache("medicare", { storage: null })).not.toThrow();
  });
});
