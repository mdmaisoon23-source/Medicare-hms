import { useEffect } from "react";
import type { BrandingConfig } from "@medi-care/types";
import {
  DEFAULT_BRANDING,
  DEFAULT_BRANDING_COLORS,
} from "@medi-care/types";

const DEFAULT_FAVICON = "/favicon.default.png";

function setFavicon(href: string): void {
  if (typeof document === "undefined") return;
  let link = document.getElementById("app-favicon") as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = "app-favicon";
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = href;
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

    setFavicon(
      config.assets.faviconUrl ||
        DEFAULT_BRANDING.assets.faviconUrl ||
        DEFAULT_FAVICON
    );
    setThemeColor(
      config.colors.primary ||
        DEFAULT_BRANDING_COLORS.primary ||
        "#FFFFFF"
    );
  }, [config, portalLabel]);
}
