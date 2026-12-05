import { useEffect } from "react";
import type { BrandingConfig } from "@medi-care/types";
import {
  DEFAULT_BRANDING,
  DEFAULT_BRANDING_COLORS,
} from "@medi-care/types";

// The page's own <link id="app-favicon"> href is the default; only a tenant
// favicon URL overrides it, and it is restored when the tenant has none.
function setFavicon(href: string | null): void {
  if (typeof document === "undefined") return;
  const link = document.getElementById("app-favicon") as HTMLLinkElement | null;
  if (!link) return;
  if (!link.dataset.defaultHref) {
    link.dataset.defaultHref = link.getAttribute("href") || "";
  }
  const next = href || link.dataset.defaultHref;
  if (next) link.setAttribute("href", next);
}

function setThemeColor(color: string): void {
  if (typeof document === "undefined") return;
  let meta = document.getElementById("theme-color") as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement("meta");
    meta.id = "theme-color";
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = color;
}

/**
 * Keep the document chrome (title suffix, favicon and theme colour) in sync
 * with the active branding without touching any of the page content.
 */
export function useDocumentBranding(
  config: BrandingConfig = DEFAULT_BRANDING,
  portalLabel?: string
): void {
  useEffect(() => {
    if (typeof document === "undefined") return;

    const appName = config.appName || DEFAULT_BRANDING.appName;
    document.title = portalLabel ? `${appName} - ${portalLabel}` : appName;

    setFavicon(config.assets.faviconUrl || null);
    setThemeColor(
      config.colors.primary ||
        DEFAULT_BRANDING_COLORS.primary ||
        "#FFFFFF"
    );
  }, [config, portalLabel]);
}
