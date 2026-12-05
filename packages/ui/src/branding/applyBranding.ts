import type { BrandingColors, BrandingConfig } from "@medi-care/types";
import { DEFAULT_BRANDING } from "@medi-care/types";
import {
  SCALE_STEPS,
  generateScale,
  readableTextChannels,
  rgbToChannels,
} from "./colorScale";

const CHANNEL_VAR = (name: "primary" | "secondary", step: number) =>
  `--brand-${name}-${step}`;

export const PRIMARY_VARS = SCALE_STEPS.map((step) =>
  CHANNEL_VAR("primary", step)
);
export const SECONDARY_VARS = SCALE_STEPS.map((step) =>
  CHANNEL_VAR("secondary", step)
);
export const ON_PRIMARY_VAR = "--brand-on-primary";
export const ALL_BRAND_VARS = [
  ...PRIMARY_VARS,
  ...SECONDARY_VARS,
  ON_PRIMARY_VAR,
];

function addScale(
  vars: Record<string, string>,
  name: "primary" | "secondary",
  hex: string | null
): boolean {
  if (!hex) return false;
  try {
    const scale = generateScale(hex);
    for (const step of SCALE_STEPS) {
      vars[CHANNEL_VAR(name, step)] = rgbToChannels(scale[step]);
    }
    return true;
  } catch {
    // Invalid cached colours are ignored rather than crashing first paint.
    return false;
  }
}

export function buildCssVars(
  colors: BrandingColors | null | undefined
): Record<string, string> {
  const vars: Record<string, string> = {};
  if (!colors) return vars;

  const primarySet = addScale(vars, "primary", colors.primary);
  addScale(vars, "secondary", colors.secondary);

  if (primarySet && colors.primary) {
    try {
      vars[ON_PRIMARY_VAR] = readableTextChannels(colors.primary);
    } catch {
      // ignore invalid colour
    }
  }

  return vars;
}

export function clearBranding(
  target: HTMLElement | null | undefined = defaultTarget()
): void {
  if (!target || !target.style) return;
  for (const name of ALL_BRAND_VARS) {
    target.style.removeProperty(name);
  }
}

/**
 * Set the runtime brand variables on a target element. Passing a config whose
 * colours are null clears every brand variable, letting the Tailwind var()
 * fallbacks show each portal's original palette.
 */
export function applyBranding(
  target: HTMLElement | null | undefined,
  branding: BrandingConfig = DEFAULT_BRANDING
): void {
  if (!target || !target.style) return;
  clearBranding(target);

  const vars = buildCssVars(branding.colors);
  for (const [name, value] of Object.entries(vars)) {
    target.style.setProperty(name, value);
  }
}

function defaultTarget(): HTMLElement | null {
  try {
    return typeof document !== "undefined" ? document.documentElement : null;
  } catch {
    return null;
  }
}
