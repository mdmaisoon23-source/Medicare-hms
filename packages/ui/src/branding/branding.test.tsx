import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrandingConfig } from "@medi-care/types";
import { DEFAULT_BRANDING } from "@medi-care/types";
import { BrandLogo } from "./BrandLogo";
import { BrandingProvider } from "./BrandingProvider";
import { useBranding } from "./useBranding";
import { useDocumentBranding } from "./useDocumentBranding";

vi.mock("@medi-care/api-client", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@medi-care/api-client")>();
  return {
    ...actual,
    fetchBranding: vi.fn().mockResolvedValue({ status: "error" }),
  };
});

const FAKE_TENANT: BrandingConfig = {
  ...DEFAULT_BRANDING,
  hospitalCode: "citycare",
  version: 2,
  appName: "CityCare Hospital",
  shortName: "City Care",
  tagline: "Care, close to home",
  footerText: "CityCare Central",
  supportEmail: "help@citycare.example",
  colors: { primary: "#2563EB", secondary: "#475569" },
  assets: {
    logoUrl: null,
    logoDarkUrl: null,
    faviconUrl: null,
    loginArtUrl: null,
  },
};

function Harness({ portalLabel }: { portalLabel?: string }) {
  const branding = useBranding();
  useDocumentBranding(branding, portalLabel);
  return (
    <div>
      <p data-testid="app-name">{branding.appName}</p>
      <p data-testid="short-name">{branding.shortName}</p>
      <p data-testid="tagline">{branding.tagline ?? "none"}</p>
      <BrandLogo />
    </div>
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.title = "";
  document.documentElement.removeAttribute("style");
});

beforeEach(() => {
  window.localStorage.clear();
});

describe("useBranding without a provider", () => {
  it("falls back to the default tenant", () => {
    render(<Harness />);

    expect(screen.getByTestId("app-name").textContent).toBe("MediCare HMS");
    expect(screen.getByTestId("short-name").textContent).toBe("MediCare");
    expect(screen.getByText("ME")).toBeTruthy();
  });
});

describe("BrandingProvider with a fake tenant", () => {
  it("exposes the tenant, renders a monogram and applies its colour", async () => {
    render(
      <BrandingProvider portalLabel="admin-portal" initialConfig={FAKE_TENANT}>
        <Harness portalLabel="admin-portal" />
      </BrandingProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId("app-name").textContent).toBe(
      "CityCare Hospital"
    );
    expect(screen.getByTestId("short-name").textContent).toBe("City Care");
    expect(screen.getByTestId("tagline").textContent).toBe(
      "Care, close to home"
    );
    expect(screen.getByText("CC")).toBeTruthy();
    expect(document.title).toBe("CityCare Hospital - admin-portal");
    expect(
      document.documentElement.style.getPropertyValue("--brand-primary-500")
    ).toBe("37 99 235");
  });

  it("keeps the default branding when the fetch fails", async () => {
    render(
      <BrandingProvider>
        <Harness />
      </BrandingProvider>
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId("app-name").textContent).toBe("MediCare HMS");
    expect(screen.getByText("ME")).toBeTruthy();
  });
});
