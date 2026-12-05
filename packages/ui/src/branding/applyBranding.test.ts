import { describe, expect, it } from "vitest";
import type { BrandingConfig } from "@medi-care/types";
import { DEFAULT_BRANDING } from "@medi-care/types";
import {
  ALL_BRAND_VARS,
  ON_PRIMARY_VAR,
  applyBranding,
  buildCssVars,
  clearBranding,
} from "./applyBranding";
import { generateScale } from "./colorScale";

function fakeElement() {
  const props = new Map<string, string>();
  return {
    props,
    style: {
      setProperty: (name: string, value: string) => {
        props.set(name, value);
      },
      removeProperty: (name: string) => {
        props.delete(name);
      },
    },
  };
}

function branding(colors: BrandingConfig["colors"]): BrandingConfig {
  return { ...DEFAULT_BRANDING, colors };
}

describe("buildCssVars", () => {
  it("returns an empty object when both colours are null", () => {
    expect(buildCssVars({ primary: null, secondary: null })).toEqual({});
    expect(buildCssVars(null)).toEqual({});
  });

  it("emits 50..950 channels for each configured colour", () => {
    const vars = buildCssVars({
      primary: "#0E9F9A",
      secondary: "#475569",
    });
    expect(vars["--brand-primary-500"]).toBe("14 159 154");
    expect(vars["--brand-secondary-500"]).toBe("71 85 105");
    expect(vars[ON_PRIMARY_VAR]).toBe("0 0 0");

    const scale = generateScale("#0E9F9A");
    expect(vars["--brand-primary-950"]).toBe(scale[950].join(" "));
  });

  it("ignores an invalid colour without throwing", () => {
    const vars = buildCssVars({ primary: "not-a-colour", secondary: null });
    expect(vars).toEqual({});
  });
});

describe("applyBranding", () => {
  it("sets all brand variables on the target", () => {
    const el = fakeElement();
    applyBranding(el as unknown as HTMLElement, branding({
      primary: "#0E9F9A",
      secondary: "#475569",
    }));

    expect(el.props.get("--brand-primary-500")).toBe("14 159 154");
    expect(el.props.get("--brand-secondary-500")).toBe("71 85 105");
    expect(el.props.get(ON_PRIMARY_VAR)).toBe("0 0 0");
    expect(el.props.size).toBe(ALL_BRAND_VARS.length);
  });

  it("clears previous variables before applying a different tenant", () => {
    const el = fakeElement();
    applyBranding(el as unknown as HTMLElement, branding({
      primary: "#0E9F9A",
      secondary: null,
    }));
    expect(el.props.has("--brand-secondary-500")).toBe(false);

    applyBranding(el as unknown as HTMLElement, branding({
      primary: "#2563EB",
      secondary: "#475569",
    }));
    expect(el.props.get("--brand-primary-500")).toBe("37 99 235");
    expect(el.props.get("--brand-secondary-500")).toBe("71 85 105");
  });

  it("clears every variable when colours are null", () => {
    const el = fakeElement();
    applyBranding(el as unknown as HTMLElement, branding({
      primary: "#0E9F9A",
      secondary: "#475569",
    }));
    expect(el.props.size).toBeGreaterThan(0);

    applyBranding(el as unknown as HTMLElement, branding({
      primary: null,
      secondary: null,
    }));
    expect(el.props.size).toBe(0);
  });

  it("can clear variables explicitly", () => {
    const el = fakeElement();
    el.props.set("--brand-primary-500", "1 2 3");
    el.props.set("--brand-on-primary", "255 255 255");
    clearBranding(el as unknown as HTMLElement);
    expect(el.props.size).toBe(0);
  });

  it("does nothing for a missing target", () => {
    expect(() => applyBranding(null)).not.toThrow();
    expect(() => clearBranding(undefined)).not.toThrow();
  });
});
