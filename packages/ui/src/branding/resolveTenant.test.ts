import { describe, expect, it } from "vitest";
import {
  TENANT_STORAGE_KEY,
  clearTenantHint,
  isValidTenantCode,
  normalizeHost,
  parseTenantHint,
  readSavedTenant,
  resolveTenant,
  resolveTenantHint,
  saveTenantCode,
  type TenantStorage,
} from "./resolveTenant";

function memoryStorage(): TenantStorage & { data: Map<string, string> } {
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

describe("tenant code validation", () => {
  it("accepts lower-case slug codes from 2 to 32 characters", () => {
    expect(isValidTenantCode("citycare")).toBe(true);
    expect(isValidTenantCode("a1")).toBe(true);
    expect(isValidTenantCode("a")).toBe(false);
    expect(isValidTenantCode("CityCare")).toBe(false);
    expect(isValidTenantCode("city care")).toBe(false);
    expect(isValidTenantCode("x".repeat(33))).toBe(false);
  });

  it("normalises hostnames", () => {
    expect(normalizeHost("HMS.Example.COM:443")).toBe("hms.example.com");
    expect(normalizeHost("https://HMS.example.com/path")).toBe("hms.example.com");
    expect(normalizeHost("example.com.")).toBe("example.com");
    expect(normalizeHost("  ")).toBeNull();
  });
});

describe("resolveTenant precedence", () => {
  it("uses a known custom-domain host before the saved code", () => {
    expect(
      resolveTenant({
        host: "hms.citycare.example",
        savedCode: "oldtenant",
        defaultCode: "medicare",
        customDomains: { "hms.citycare.example": "citycare" },
      })
    ).toEqual({
      code: "citycare",
      host: "hms.citycare.example",
      source: "host",
    });
  });

  it("falls back to the saved code when the host is unknown", () => {
    expect(
      resolveTenant({
        host: "localhost",
        savedCode: "citycare",
        defaultCode: "medicare",
        customDomains: {},
      })
    ).toEqual({ code: "citycare", host: "localhost", source: "saved" });
  });

  it("uses the default tenant when nothing else is available", () => {
    expect(resolveTenant({})).toEqual({
      code: "medicare",
      host: null,
      source: "default",
    });
    expect(resolveTenant({ savedCode: "INVALID!" })).toEqual({
      code: "medicare",
      host: null,
      source: "default",
    });
  });

  it("honours an explicit default code", () => {
    expect(resolveTenant({ defaultCode: "fallback" })).toEqual({
      code: "fallback",
      host: null,
      source: "default",
    });
  });
});

describe("tenant hint storage", () => {
  it("parses a valid ?h= hint and rejects invalid ones", () => {
    expect(parseTenantHint("?h=citycare&x=1")).toBe("citycare");
    expect(parseTenantHint("h=citycare")).toBe("citycare");
    expect(parseTenantHint("?h=Bad Code")).toBeNull();
    expect(parseTenantHint("?x=1")).toBeNull();
    expect(parseTenantHint("")).toBeNull();
  });

  it("saves and reads a valid tenant", () => {
    const storage = memoryStorage();
    expect(saveTenantCode("citycare", storage)).toBe("citycare");
    expect(storage.data.get(TENANT_STORAGE_KEY)).toBe("citycare");
    expect(readSavedTenant(storage)).toBe("citycare");

    expect(saveTenantCode("BAD", storage)).toBeNull();
    expect(readSavedTenant(storage)).toBe("citycare");
  });

  it("clears the stored hint", () => {
    const storage = memoryStorage();
    saveTenantCode("citycare", storage);
    clearTenantHint(storage);
    expect(readSavedTenant(storage)).toBeNull();
  });

  it("resolves the URL hint first, persists it, and strips ?h=", () => {
    const storage = memoryStorage();
    const calls: unknown[][] = [];
    const history = {
      state: { from: "test" },
      replaceState: (...args: unknown[]) => {
        calls.push(args);
      },
    };

    const code = resolveTenantHint({
      search: "?h=citycare&keep=1",
      storage,
      history,
      location: { pathname: "/portal/", hash: "#top" },
    });

    expect(code).toBe("citycare");
    expect(storage.data.get(TENANT_STORAGE_KEY)).toBe("citycare");
    expect(calls).toEqual([
      [{ from: "test" }, "", "/portal/?keep=1#top"],
    ]);
  });

  it("returns the saved code when no URL hint exists", () => {
    const storage = memoryStorage();
    storage.setItem(TENANT_STORAGE_KEY, "citycare");
    expect(
      resolveTenantHint({ search: "", storage, history: null })
    ).toBe("citycare");
  });

  it("ignores storage failures", () => {
    const storage: TenantStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(readSavedTenant(storage)).toBeNull();
    expect(() => saveTenantCode("citycare", storage)).not.toThrow();
    expect(() => clearTenantHint(storage)).not.toThrow();
    expect(() =>
      resolveTenantHint({ search: "?h=citycare", storage, history: null })
    ).not.toThrow();
  });
});
