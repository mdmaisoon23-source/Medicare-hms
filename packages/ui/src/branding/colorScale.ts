// Deterministic brand palette generation. Anchor is step 500.
export type RGB = [number, number, number];

export const SCALE_STEPS = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
] as const;

export type ScaleStep = (typeof SCALE_STEPS)[number];

const TINT: Record<number, number> = {
  50: 0.95,
  100: 0.9,
  200: 0.75,
  300: 0.6,
  400: 0.3,
};

const SHADE: Record<number, number> = {
  600: 0.12,
  700: 0.27,
  800: 0.42,
  900: 0.57,
  950: 0.72,
};

export function hexToRgb(hex: string): RGB {
  let value = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    value = value
      .split("")
      .map((char) => `${char}${char}`)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

export function rgbToHex(rgb: RGB): string {
  return `#${rgb
    .map((channel) => clampChannel(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

function clampChannel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

export function mix(a: RGB, b: RGB, amount: number): RGB {
  return [
    clampChannel(a[0] * (1 - amount) + b[0] * amount),
    clampChannel(a[1] * (1 - amount) + b[1] * amount),
    clampChannel(a[2] * (1 - amount) + b[2] * amount),
  ];
}

export function generateScale(hex: string): Record<ScaleStep, RGB> {
  const base = hexToRgb(hex);
  const out = {} as Record<ScaleStep, RGB>;
  out[500] = base;
  for (const step of Object.keys(TINT).map(Number) as ScaleStep[]) {
    out[step] = mix(base, [255, 255, 255], TINT[step]);
  }
  for (const step of Object.keys(SHADE).map(Number) as ScaleStep[]) {
    out[step] = mix(base, [0, 0, 0], SHADE[step]);
  }
  return out;
}

export function hexToChannels(hex: string): string {
  return hexToRgb(hex).join(" ");
}

export function rgbToChannels(rgb: RGB): string {
  return rgb.join(" ");
}

export function channelsToRgb(channels: string): RGB {
  const parts = channels.trim().split(/\s+/).map(Number);
  if (
    parts.length !== 3 ||
    parts.some((part) => !Number.isFinite(part) || part < 0 || part > 255)
  ) {
    throw new Error(`Invalid RGB channels: ${channels}`);
  }
  return [parts[0], parts[1], parts[2]];
}

function channelLuminance(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928
    ? srgb / 12.92
    : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastWithWhite(hex: string): number {
  return contrastRatio(hex, "#FFFFFF");
}

export function contrastWithBlack(hex: string): number {
  return contrastRatio(hex, "#000000");
}

/** Pick white or black text for the supplied background, per WCAG 2.x. */
export function readableTextColor(backgroundHex: string): "#FFFFFF" | "#000000" {
  return contrastWithWhite(backgroundHex) >= contrastWithBlack(backgroundHex)
    ? "#FFFFFF"
    : "#000000";
}

export function readableTextChannels(backgroundHex: string): string {
  return readableTextColor(backgroundHex) === "#FFFFFF" ? "255 255 255" : "0 0 0";
}
