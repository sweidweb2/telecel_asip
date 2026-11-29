const LOCAL_SITE_URL = "http://localhost:3000";

type SiteUrlEnv = Partial<
  Record<
    | "NEXT_PUBLIC_SITE_URL"
    | "VERCEL_PROJECT_PRODUCTION_URL"
    | "VERCEL_URL"
    | "VERCEL_ENV"
    | "NODE_ENV",
    string | undefined
  >
>;

function parseOrigin(value: string | undefined): URL | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    // Vercel system variables are bare hosts ("asip.example.com").
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return new URL(url.origin);
  } catch {
    return null;
  }
}

function isLocalHost(url: URL): boolean {
  return ["localhost", "127.0.0.1", "0.0.0.0", "[::1]"].includes(url.hostname);
}

/**
 * Public origin used for canonical URLs, hreflang, sitemap and Open Graph.
 *
 * Order: `NEXT_PUBLIC_SITE_URL` → Vercel production domain → Vercel deployment
 * URL (previews) → localhost (development only). A production build that still
 * resolves to localhost would tell search engines the site lives on
 * localhost, so it is reported loudly.
 */
export function resolveSiteUrl(env: SiteUrlEnv = process.env): URL {
  const configured = parseOrigin(env.NEXT_PUBLIC_SITE_URL);
  const isProduction = env.NODE_ENV === "production";

  // An explicit non-local URL always wins. A localhost value copied from
  // .env.example is ignored in production in favour of the real host.
  if (configured && !(isProduction && isLocalHost(configured))) {
    return configured;
  }

  const vercel =
    (env.VERCEL_ENV === "production"
      ? parseOrigin(env.VERCEL_PROJECT_PRODUCTION_URL)
      : null) ??
    parseOrigin(env.VERCEL_URL) ??
    parseOrigin(env.VERCEL_PROJECT_PRODUCTION_URL);
  if (vercel) return vercel;

  return configured ?? new URL(LOCAL_SITE_URL);
}

let warned = false;

export function siteUrl(): URL {
  const url = resolveSiteUrl();
  if (
    !warned &&
    process.env.NODE_ENV === "production" &&
    isLocalHost(url) &&
    !process.env.CI
  ) {
    warned = true;
    console.warn(
      "[seo] NEXT_PUBLIC_SITE_URL is not set to the public domain: canonical, hreflang and sitemap URLs point to localhost. Set NEXT_PUBLIC_SITE_URL (e.g. https://your-domain) in the production environment and rebuild.",
    );
  }
  return url;
}

export function absoluteUrl(path: string = "/"): string {
  return new URL(path, siteUrl()).toString();
}
