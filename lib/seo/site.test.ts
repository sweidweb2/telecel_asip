import { describe, expect, it } from "vitest";

import { resolveSiteUrl } from "@/lib/seo/site";

describe("resolveSiteUrl (canonical origin)", () => {
  it("uses NEXT_PUBLIC_SITE_URL when it is the public domain", () => {
    expect(
      resolveSiteUrl({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://asip.example.com/",
      }).toString(),
    ).toBe("https://asip.example.com/");
  });

  it("keeps only the origin (no stray path) and accepts a bare host", () => {
    expect(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://asip.example.com/en" })
        .origin,
    ).toBe("https://asip.example.com");
    expect(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "asip.example.com" }).origin,
    ).toBe("https://asip.example.com");
  });

  it("never lets a localhost value leak into a production build on Vercel", () => {
    expect(
      resolveSiteUrl({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "asip.example.com",
        VERCEL_URL: "asip-abc123.vercel.app",
      }).origin,
    ).toBe("https://asip.example.com");
  });

  it("falls back to the Vercel production domain, then the deployment URL", () => {
    expect(
      resolveSiteUrl({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "asip.example.com",
        VERCEL_URL: "asip-abc123.vercel.app",
      }).origin,
    ).toBe("https://asip.example.com");
    expect(
      resolveSiteUrl({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_PRODUCTION_URL: "asip.example.com",
        VERCEL_URL: "asip-git-feature.vercel.app",
      }).origin,
    ).toBe("https://asip-git-feature.vercel.app");
  });

  it("uses localhost only for local development", () => {
    expect(resolveSiteUrl({ NODE_ENV: "development" }).origin).toBe(
      "http://localhost:3000",
    );
    expect(
      resolveSiteUrl({
        NODE_ENV: "development",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
      }).origin,
    ).toBe("http://localhost:3000");
  });

  it("ignores malformed values", () => {
    expect(
      resolveSiteUrl({ NODE_ENV: "development", NEXT_PUBLIC_SITE_URL: "::::" })
        .origin,
    ).toBe("http://localhost:3000");
  });
});
