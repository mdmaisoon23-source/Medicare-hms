// Branding types shared by the public API, the API client and the UI.

export interface BrandingColors {
  primary: string | null;
  secondary: string | null;
}

export interface BrandingAssets {
  logoUrl: string | null;
  logoDarkUrl: string | null;
  faviconUrl: string | null;
  loginArtUrl: string | null;
}

/** Camel-cased branding contract returned by the public API. */
export interface BrandingConfig {
  hospitalCode: string;
  version: number;
  appName: string;
  shortName: string;
  tagline: string | null;
  footerText: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  colors: BrandingColors;
  assets: BrandingAssets;
}

/** Alias kept short for consumers that only need the public shape. */
export type Branding = BrandingConfig;

export interface BrandingFull extends BrandingConfig {
  legalName: string | null;
  registrationNo: string | null;
  documentFooterText: string | null;
  emailFromName: string | null;
  emailReplyTo: string | null;
  address: string | null;
  phone: string | null;
}

/** Exact snake_case payload served by GET /public/branding. */
export interface BrandingApiResponse {
  hospital_code: string;
  version: number;
  app_name: string;
  short_name: string;
  tagline: string | null;
  footer_text: string | null;
  support_email: string | null;
  support_phone: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  logo_url: string | null;
  logo_dark_url: string | null;
  favicon_url: string | null;
  login_art_url: string | null;
}

/** Current admin-portal palette, used as the default/fallback tenant. */
export const DEFAULT_BRANDING_COLORS: BrandingColors = {
  primary: "#0E9F9A",
  secondary: "#475569",
};

export const DEFAULT_BRANDING: BrandingConfig = {
  hospitalCode: "medicare",
  version: 0,
  appName: "MediCare HMS",
  shortName: "MediCare",
  tagline: null,
  footerText: null,
  supportEmail: null,
  supportPhone: null,
  // Null keeps every portal's own palette through the Tailwind var() fallback.
  colors: { primary: null, secondary: null },
  assets: {
    logoUrl: null,
    logoDarkUrl: null,
    faviconUrl: null,
    loginArtUrl: null,
  },
};

/** Shown when an explicit tenant hint no longer resolves. */
export const UNKNOWN_TENANT: BrandingConfig = {
  ...DEFAULT_BRANDING,
  hospitalCode: "unknown",
  appName: "Unknown Hospital",
  shortName: "Hospital",
  colors: { primary: null, secondary: null },
};
