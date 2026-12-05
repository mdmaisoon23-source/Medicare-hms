import * as React from "react";
import { isDefaultBranding } from "./defaultBranding";
import { useBranding } from "./useBranding";

export interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  /** Wrapper classes used specifically for the monogram fallback. */
  monogramClassName?: string;
  /** Inner mark rendered instead of a monogram for the default tenant. */
  defaultMark?: React.ReactNode;
  /** Override the accessible image label. */
  alt?: string;
}

export function getMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

/**
 * Renders the tenant logo when one exists, otherwise an intentional monogram
 * of the short name. The default tenant can supply its original mark so the
 * first customer stays pixel-identical.
 */
export function BrandLogo({
  className,
  imgClassName,
  monogramClassName,
  defaultMark,
  alt,
}: BrandLogoProps): React.ReactElement {
  const branding = useBranding();
  const label = alt ?? `${branding.appName || "Hospital"} logo`;
  const logoUrl = branding.assets.logoUrl;

  if (logoUrl) {
    return (
      <span className={className}>
        <img
          src={logoUrl}
          alt={label}
          className={imgClassName ?? "h-full w-full object-contain"}
        />
      </span>
    );
  }

  if (defaultMark && isDefaultBranding(branding)) {
    return <span className={className}>{defaultMark}</span>;
  }

  const name = branding.shortName || branding.appName || "Hospital";

  return (
    <span
      role="img"
      aria-label={label}
      className={
        monogramClassName ??
        [className, "bg-primary-600 text-white"].filter(Boolean).join(" ")
      }
    >
      {getMonogram(name)}
    </span>
  );
}
