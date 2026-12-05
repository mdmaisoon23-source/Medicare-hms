// CommonJS mirror of colorScale.ts, consumed by tailwind-preset.cjs.
const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const TINT = { 50: 0.95, 100: 0.9, 200: 0.75, 300: 0.6, 400: 0.3 };
const SHADE = { 600: 0.12, 700: 0.27, 800: 0.42, 900: 0.57, 950: 0.72 };

function clampChannel(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function hexToRgb(hex) {
  let value = String(hex).trim().replace(/^#/, "");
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

function rgbToHex(rgb) {
  return `#${rgb
    .map((channel) => clampChannel(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

function mix(a, b, amount) {
  return [
    clampChannel(a[0] * (1 - amount) + b[0] * amount),
    clampChannel(a[1] * (1 - amount) + b[1] * amount),
    clampChannel(a[2] * (1 - amount) + b[2] * amount),
  ];
}

function generateScale(hex) {
  const base = hexToRgb(hex);
  const out = { 500: base };
  for (const step of Object.keys(TINT)) {
    out[step] = mix(base, [255, 255, 255], TINT[step]);
  }
  for (const step of Object.keys(SHADE)) {
    out[step] = mix(base, [0, 0, 0], SHADE[step]);
  }
  return out;
}

function hexToChannels(hex) {
  return hexToRgb(hex).join(" ");
}

function channelLuminance(channel) {
  const srgb = channel / 255;
  return srgb <= 0.03928
    ? srgb / 12.92
    : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function readableTextColor(backgroundHex) {
  return contrastRatio(backgroundHex, "#FFFFFF") >=
    contrastRatio(backgroundHex, "#000000")
    ? "#FFFFFF"
    : "#000000";
}

module.exports = {
  SCALE_STEPS,
  TINT,
  SHADE,
  hexToRgb,
  rgbToHex,
  mix,
  generateScale,
  hexToChannels,
  relativeLuminance,
  contrastRatio,
  readableTextColor,
};
