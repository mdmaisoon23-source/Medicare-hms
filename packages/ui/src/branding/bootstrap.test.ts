import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const BOOTSTRAP = readFileSync(resolve(here, "bootstrap.js"), "utf8");

function memoryStorage(values: Record<string, string> = {}) {
  const data = new Map(Object.entries(values));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

function setup(values: Record<string, string> = {}) {
  const props = new Map<string, string>();
  const linkAttrs = new Map<string, string>();
  const themeAttrs = new Map<string, string>();
  const storage = memoryStorage(values);

  const root = {
    style: {
      setProperty: (name: string, value: string) => {
        props.set(name, value);
      },
      removeProperty: (name: string) => {
        props.delete(name);
      },
    },
  };

  const link = {
    setAttribute: (name: string, value: string) => {
      linkAttrs.set(name, value);
    },
  };

  const theme = {
    setAttribute: (name: string, value: string) => {
      themeAttrs.set(name, value);
    },
  };

  const document = {
    title: "Loading…",
    documentElement: root,
    getElementById: (id: string) =>
      id === "app-favicon" ? link : id === "theme-color" ? theme : null,
  };

  return {
    context: {
      window: { localStorage: storage },
      document,
      console,
    },
    storage,
    props,
    linkAttrs,
    themeAttrs,
    document,
  };
}

function run(context: Record<string, unknown>) {
  return runInNewContext(BOOTSTRAP, context, { timeout: 1000 });
}

describe("branding bootstrap", () => {
  it("does not throw with an empty localStorage", () => {
    const env = setup();
    expect(() => run(env.context)).not.toThrow();
    expect(env.document.title).toBe("Loading…");
    expect(env.props.size).toBe(0);
  });

  it("does not throw with corrupt JSON or a corrupt payload", () => {
    const corruptJson = setup({
      "hms.branding.v1:default": "{not-json",
    });
    expect(() => run(corruptJson.context)).not.toThrow();

    const corruptPayload = setup({
      "hms.branding.v1:default": JSON.stringify({ config: "nope" }),
    });
    expect(() => run(corruptPayload.context)).not.toThrow();
    expect(corruptPayload.document.title).toBe("Loading…");
  });

  it("sets variables, title, favicon and theme colour from cached branding", () => {
    const env = setup({
      "hms.tenant": "citycare",
      "hms.branding.v1:citycare": JSON.stringify({
        config: {
          appName: "CityCare Hospital",
          colors: { primary: "#0E9F9A", secondary: "#475569" },
          assets: { faviconUrl: "/assets/citycare.ico" },
        },
        etag: '"v1"',
        fetchedAt: Date.now(),
      }),
    });

    expect(() => run(env.context)).not.toThrow();
    expect(env.document.title).toBe("CityCare Hospital");
    expect(env.props.get("--brand-primary-500")).toBe("14 159 154");
    expect(env.props.get("--brand-secondary-500")).toBe("71 85 105");
    expect(env.props.get("--brand-on-primary")).toBe("0 0 0");
    expect(env.linkAttrs.get("href")).toBe("/assets/citycare.ico");
    expect(env.themeAttrs.get("content")).toBe("#0E9F9A");
  });

  it("falls back to the default cache bucket without a tenant hint", () => {
    const env = setup({
      "hms.branding.v1:default": JSON.stringify({
        config: {
          appName: "MediCare HMS",
          colors: { primary: "#0E9F9A", secondary: null },
          assets: {},
        },
      }),
    });

    expect(() => run(env.context)).not.toThrow();
    expect(env.document.title).toBe("MediCare HMS");
    expect(env.props.get("--brand-primary-500")).toBe("14 159 154");
    expect(env.props.has("--brand-secondary-500")).toBe(false);
  });

  it("does not throw when window is missing entirely", () => {
    const env = setup();
    const context = { document: env.document, console };
    expect(() => run(context)).not.toThrow();
  });
});
