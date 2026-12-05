import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import {
  SCALE_STEPS,
  channelsToRgb,
  contrastRatio,
  contrastWithBlack,
  contrastWithWhite,
  generateScale,
  hexToChannels,
  hexToRgb,
  readableTextChannels,
  readableTextColor,
  relativeLuminance,
  rgbToHex,
} from "./colorScale";

const require = createRequire(import.meta.url);
const createBrandPreset = require("../../tailwind-preset.cjs") as (options?: {
  primary?: string;
  secondary?: string;
}) => {
  theme: {
    extend: {
      colors: {
        primary: Record<number, string>;
        secondary: Record<number, string>;
      };
    };
  };
};

describe("hex conversion", () => {
  it("parses 6-digit and 3-digit hex values", () => {
    expect(hexToRgb("#0E9F9A")).toEqual([14, 159, 154]);
    expect(hexToRgb("0e9f9a")).toEqual([14, 159, 154]);
    expect(hexToRgb("#fff")).toEqual([255, 255, 255]);
  });

  it("rejects malformed colours", () => {
    expect(() => hexToRgb("#12345")).toThrow();
    expect(() => hexToRgb("teal")).toThrow();
    expect(() => hexToRgb("#GGGGGG")).toThrow();
  });

  it("round-trips through hex and channel strings", () => {
    expect(rgbToHex([14, 159, 154])).toBe("#0e9f9a");
    expect(hexToChannels("#0E9F9A")).toBe("14 159 154");
    expect(channelsToRgb("14 159 154")).toEqual([14, 159, 154]);
    expect(() => channelsToRgb("14 999 154")).toThrow();
  });
});

describe("generateScale", () => {
  it("anchors step 500 on the exact input colour", () => {
    const scale = generateScale("#0E9F9A");
    expect(scale[500]).toEqual([14, 159, 154]);
    expect(Object.keys(scale).map(Number).sort((a, b) => a - b)).toEqual([
      ...SCALE_STEPS,
    ]);
  });

  it("gets lighter toward 50 and darker toward 950", () => {
    const scale = generateScale("#0E9F9A");
    expect(relativeLuminance(rgbToHex(scale[50]))).toBeGreaterThan(
      relativeLuminance(rgbToHex(scale[500]))
    );
    expect(relativeLuminance(rgbToHex(scale[950]))).toBeLessThan(
      relativeLuminance(rgbToHex(scale[500]))
    );
  });

  it("keeps every channel inside the byte range", () => {
    const scale = generateScale("#FF0000");
    for (const step of SCALE_STEPS) {
      for (const channel of scale[step]) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      }
    }
  });
});

describe("WCAG contrast", () => {
  it("computes the known black/white ratio", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastWithWhite("#000000")).toBeCloseTo(21, 5);
    expect(contrastWithBlack("#FFFFFF")).toBeCloseTo(21, 5);
  });

  it("chooses readable white or black text", () => {
    expect(readableTextColor("#FFFFFF")).toBe("#000000");
    expect(readableTextColor("#000000")).toBe("#FFFFFF");
    expect(readableTextChannels("#000000")).toBe("255 255 255");
  });

  it("measures the default teal against white", () => {
    expect(contrastWithWhite("#0E9F9A")).toBeGreaterThan(3);
    expect(contrastWithWhite("#0E9F9A")).toBeLessThan(4.5);
  });
});

describe("tailwind preset fallbacks", () => {
  it("uses the passed portal colour as the 500 fallback", () => {
    const preset = createBrandPreset({
      primary: "#0E9F9A",
      secondary: "#475569",
    });
    const primary = preset.theme.extend.colors.primary;
    expect(primary[500]).toContain("--brand-primary-500");
    expect(primary[500]).toContain("14 159 154");
    expect(primary[500]).toContain("<alpha-value>");

    const secondary = preset.theme.extend.colors.secondary;
    expect(secondary[700]).toContain("--brand-secondary-700");
    expect(secondary[700]).toContain(
      generateScale("#475569")[700].join(" ")
    );
  });

  it("defaults to the current admin palette", () => {
    const preset = createBrandPreset();
    expect(preset.theme.extend.colors.primary[500]).toContain("14 159 154");
  });
});
