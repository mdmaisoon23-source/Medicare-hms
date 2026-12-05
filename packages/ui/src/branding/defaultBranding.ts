// The default tenant is defined once in @medi-care/types so the API client and
// every portal share the same values. Re-exported here for the UI package.
export {
  DEFAULT_BRANDING,
  DEFAULT_BRANDING_COLORS,
  UNKNOWN_TENANT,
} from "@medi-care/types";
export type {
  Branding,
  BrandingApiResponse,
  BrandingAssets,
  BrandingColors,
  BrandingConfig,
  BrandingFull,
} from "@medi-care/types";
