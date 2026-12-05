import * as React from "react";
import type { BrandingConfig } from "@medi-care/types";
import { DEFAULT_BRANDING } from "@medi-care/types";
import {
  fetchBranding,
  readBrandingCache,
} from "@medi-care/api-client";
import { applyBranding } from "./applyBranding";
import {
  clearTenantHint,
  normalizeHost,
  resolveTenant,
  resolveTenantHint,
} from "./resolveTenant";
import { useDocumentBranding } from "./useDocumentBranding";

export interface BrandingProviderProps {
  /** Human-readable portal name used for the document title suffix. */
  portalLabel?: string;
  children: React.ReactNode;
  /** Optional starting config, primarily useful for previews and tests. */
  initialConfig?: BrandingConfig;
}

export const BrandingContext =
  React.createContext<BrandingConfig>(DEFAULT_BRANDING);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function readTenantConfig(): BrandingConfig {
  try {
    const host = normalizeHost(
      typeof window !== "undefined" ? window.location.hostname : null
    );
    const hint = resolveTenantHint();
    const resolution = resolveTenant({ host, savedCode: hint });
    const cached = readBrandingCache(resolution.code);
    if (cached) return cached.config;
  } catch {
    // Cached branding is a best-effort optimisation only.
  }
  return DEFAULT_BRANDING;
}

function readResolution() {
  try {
    const host = normalizeHost(
      typeof window !== "undefined" ? window.location.hostname : null
    );
    const hint = resolveTenantHint();
    return resolveTenant({ host, savedCode: hint });
  } catch {
    return resolveTenant({});
  }
}

/**
 * Resolves the active tenant, applies its palette and exposes the branding to
 * every descendant. Rendering is never blocked: until (or unless) the network
 * responds, the cached or built-in defaults are used.
 */
export function BrandingProvider({
  portalLabel,
  children,
  initialConfig,
}: BrandingProviderProps): React.ReactElement {
  const [config, setConfig] = React.useState<BrandingConfig>(
    () => initialConfig ?? readTenantConfig()
  );

  React.useEffect(() => {
    let alive = true;
    const resolution = readResolution();

    void fetchBranding({
      code: resolution.code,
      host: resolution.host,
    })
      .then((result) => {
        if (!alive) return;
        if (result.status === "ok" && result.config) {
          setConfig(result.config);
          return;
        }
        if (result.status === "not_found") {
          clearTenantHint();
          return;
        }
        if (result.config) {
          setConfig(result.config);
        }
      })
      .catch(() => {
        // Network failures keep the cached/default branding in place.
      });

    return () => {
      alive = false;
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    applyBranding(
      typeof document !== "undefined" ? document.documentElement : null,
      config
    );
  }, [config]);

  useDocumentBranding(config, portalLabel);

  return (
    <BrandingContext.Provider value={config}>
      {children}
    </BrandingContext.Provider>
  );
}
