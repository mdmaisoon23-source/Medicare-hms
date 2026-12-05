import { useContext } from "react";
import type { BrandingConfig } from "@medi-care/types";
import { DEFAULT_BRANDING } from "@medi-care/types";
import { BrandingContext } from "./BrandingProvider";

/**
 * Read the active branding. When no provider is mounted (legacy portals) this
 * deliberately falls back to the default tenant so shared components keep
 * rendering exactly as before.
 */
export function useBranding(): BrandingConfig {
  return useContext(BrandingContext) ?? DEFAULT_BRANDING;
}
